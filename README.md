# Sodacity

# Requirements

- go 1.25.1+
- github.com/gorilla/websocket v1.5.3+

# Usage

Simply run the binary to start the server. Either `go run .` as a project or
the `sodacity` binary after installing.

Open `http://localhost:8080/` to play in the browser.

`WASD` to move around, open the devtools console to read incoming message and
write by writing `msg("your message here")`.

# Install

1. Ensure `$GOPATH` is setup correctly, and add it to your `$PATH` in your
`.bashrc` / `.zshrc` like so:

```bash
export GOPATH=$(go env GOPATH)
export GOBIN=$GOPATH/bin
export PATH=$PATH:$GOBIN
```

2. Install it by running:

```bash
go install github.com/el-damiano/sodacity@latest
```

Or alternatively:

```bash
git clone https://github.com/el-damiano/sodacity.git &&
cd sodacity &&
go install .
```

# Uninstall

Either remove the file under `$GOBIN/sodacity`, or go to where you have
cloned the repo and run:

```bash
go clean -i -cache -modcache
```
