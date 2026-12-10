window.peerSync = {
    peer: null,
    conn: null,

    hostSession: function (dotNetHelper) {
        this.peer = new Peer({ config: { iceServers: [] } });

        return new Promise((resolve, reject) => {
            this.peer.on('open', (id) => {
                const url = `${window.location.origin}${window.location.pathname}#connect=${id}`;
                resolve(url);
            });

            this.peer.on('connection', (connection) => {
                this.conn = connection;
                this.setupConnection(dotNetHelper);
            });

            this.peer.on('error', (err) => reject(err.toString()));
        });
    },

    joinSession: function (hostId, dotNetHelper) {
        this.peer = new Peer({ config: { iceServers: [] } });

        this.peer.on('open', () => {
            this.conn = this.peer.connect(hostId, { reliable: true });
            this.setupConnection(dotNetHelper);
        });
    },

    setupConnection: function (dotNetHelper) {
        this.conn.on('open', () => {
            this.peer.disconnect();
            dotNetHelper.invokeMethodAsync('OnConnected');
        });

        this.conn.on('data', (data) => {
            dotNetHelper.invokeMethodAsync('OnDataReceived', data);
        });
    },

    sendData: function (payload) {
        if (this.conn && this.conn.open) {
            this.conn.send(payload);
        }
    },

    renderQr: function (elementId, text) {
        const el = document.getElementById(elementId);
        if (el) {
            el.innerHTML = "";
            new QRCode(el, { text: text, width: 256, height: 256 });
        }
    }
};
