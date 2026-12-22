(function () {
    class MessageStripAPS extends HTMLElement {
        constructor() {
            super();
            this.attachShadow({
                mode: "open"
            });

            this.shadowRoot.innerHTML = `
                <div style="
                    font-family: Arial;
                    padding: 10px;
                ">
                    MessageStrip Custom Widget
                    <br><br>
                    Configuration is performed via script methods.
                </div>
            `;
        }
    }
    customElements.define(
        "wzeller-messagestrip-aps",
        MessageStripAPS
    );
})();