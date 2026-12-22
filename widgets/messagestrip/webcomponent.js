(function () {
    let version = "26.11.0";

    class MessageStripWidget extends HTMLElement {
        constructor() {
            super();

            this._type = "Information";
            this._text = "";
            this._showIcon = true;
            this._showCloseButton = false;
            this._customIcon = "";

            this.init();
        }
        init() {
            this.MS = new sap.m.MessageStrip({
                text: this._text,
                type: this._type,
                showIcon: this._showIcon,
                showCloseButton: this._showCloseButton,
                customIcon: this._customIcon
            });
            this.MS.placeAt(this);
        }

        setProperties(
            type,
            text,
            showIcon,
            showCloseButton,
            customIcon
        ) {
            this._type = type;
            this._text = text;
            this._showIcon = showIcon;
            this._showCloseButton = showCloseButton;
            this._customIcon = customIcon;

            this.MS.setType(type);
            this.MS.setText(text);
            this.MS.setShowIcon(showIcon);
            this.MS.setShowCloseButton(showCloseButton);
            if (customIcon) {
                this.MS.setCustomIcon(customIcon);
            }
            this.dispatchEvent(new CustomEvent(
                "propertiesChanged",
                {
                    detail: {
                        properties: {
                            type: type,
                            text: text,
                            showIcon: showIcon,
                            showCloseButton: showCloseButton,
                            customIcon: customIcon
                        }
                    }
                }
            ));
        }
        getType() {
            return {
                type: this._type
            };
        }
        set type(value) {
            this._type = value;
            if (this.MS) {
                this.MS.setType(value);
            }
        }
        set text(value) {
            this._text = value;
            if (this.MS) {
                this.MS.setText(value);
            }
        }
        set showIcon(value) {
            this._showIcon = value;
            if (this.MS) {
                this.MS.setShowIcon(value);
            }
        }
        set showCloseButton(value) {
            this._showCloseButton = value;
            if (this.MS) {
                this.MS.setShowCloseButton(value);
            }
        }
        set customIcon(value) {
            this._customIcon = value;
            if (this.MS && value) {
                this.MS.setCustomIcon(value);
            }
        }
    }

    customElements.define(
        "wzeller-messagestrip",
        MessageStripWidget
    );
})();
