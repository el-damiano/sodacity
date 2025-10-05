package main

import (
	"bytes"
	"flag"
	"log"
	"net/http"
	"time"

	"github.com/gorilla/websocket"
)

type GameHub struct {
	clients    map[*Client]bool
	broadcast  chan []byte
	register   chan *Client
	unregister chan *Client
}

func newGameHub() *GameHub {
	return &GameHub{
		clients:    make(map[*Client]bool),
		broadcast:  make(chan []byte),
		register:   make(chan *Client),
		unregister: make(chan *Client),
	}
}

func (gameHub *GameHub) run() {
	for {
		select {
		case client := <-gameHub.register:
			gameHub.clients[client] = true
		case client := <-gameHub.unregister:
			_, ok := gameHub.clients[client]
			if ok {
				delete(gameHub.clients, client)
				close(client.send)
			}
		case message := <-gameHub.broadcast:
			for client := range gameHub.clients {
				select {
				case client.send <- message:
				default:
					close(client.send)
					delete(gameHub.clients, client) // why do we do this?
				}
			}
		}
	}
}

const (
	writeWait      = 10 * time.Second
	pongWait       = 60 * time.Second
	pingPeriod     = (pongWait * 9) / 10
	messageSize    = 256
	messageSizeMax = 256
)

// represents connected user, is meant to be connected and disconnected
// maybe merge it into Entity... cause they might need a websocket connection too
type Client struct {
	gameHub     *GameHub
	conn        *websocket.Conn
	send        chan []byte
	ID          string
	TokenSecret string `json:"token"`
	Entity      *Entity
}

type Entity struct {
	ID int64 `json:"id"`
	X  int64 `json:"x"`
	Y  int64 `json:"y"`
	Z  int64 `json:"z"`
}

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
}

var (
	newline = []byte{'\n'}
	space   = []byte{' '}
)

// NOTE: expected to start a goroutine for each connection and doing reads
// only fro it to have at max one reader per connection
func (client *Client) readPump() {
	defer func() {
		client.gameHub.unregister <- client
		client.conn.Close()
	}()
	deadlineTime := func() time.Time {
		return time.Now().Add(pongWait)
	}
	pongHandler := func(string) error {
		client.conn.SetReadDeadline(deadlineTime())
		return nil
	}

	client.conn.SetReadLimit(messageSizeMax)
	client.conn.SetReadDeadline(deadlineTime())
	client.conn.SetPongHandler(pongHandler)

	for {
		_, message, err := client.conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(
				err,
				websocket.CloseGoingAway,
				websocket.CloseAbnormalClosure,
			) {
				log.Printf("error: %v", err)
			}
			break
		}
		message = bytes.TrimSpace(bytes.Replace(message, newline, space, -1))
		client.gameHub.broadcast <- message
	}
}

// NOTE: expected to start a goroutine for each connection and doing writes
// only to it to have at max one writer per connection
func (client *Client) writePump() {
	ticker := time.NewTicker(pingPeriod)
	defer func() {
		ticker.Stop()
		client.conn.Close()
	}()
	deadlineTime := func() time.Time {
		return time.Now().Add(pongWait)
	}

	for {
		select {
		case message, ok := <-client.send:
			client.conn.SetWriteDeadline(deadlineTime())
			if !ok {
				// The hub closed the channel.
				client.conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}

			w, err := client.conn.NextWriter(websocket.TextMessage)
			if err != nil {
				return
			}
			w.Write(message)

			messageQueueCount := len(client.send)
			for i := 0; i < messageQueueCount; i++ {
				w.Write(newline)
				w.Write(<-client.send)
			}

			if err := w.Close(); err != nil {
				return
			}
		case <-ticker.C:
			client.conn.SetWriteDeadline(deadlineTime())
			err := client.conn.WriteMessage(websocket.PingMessage, nil)
			if err != nil {
				return
			}
		}
	}
}

func webSocketServe(gameHub *GameHub, w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println(err)
		return
	}
	client := &Client{
		gameHub: gameHub,
		conn:    conn,
		send:    make(chan []byte, messageSize)}
	client.gameHub.register <- client

	go client.writePump()
	go client.readPump()

}

var addr = flag.String("addr", ":8080", "http service address")
var gameDir = "./web"

func main() {
	gameHub := newGameHub()
	go gameHub.run()

	http.Handle("/", http.FileServer(http.Dir(gameDir)))
	http.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		webSocketServe(gameHub, w, r)
	})

	log.Printf("Serving files from %s on: http://localhost%s\n", gameDir, *addr)
	err := http.ListenAndServe(*addr, nil)
	if err != nil {
		log.Fatal("ListenAndServe: ", err)
	}

	return
}
