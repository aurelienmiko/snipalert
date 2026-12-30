import { ImageResponse } from "next/og";

export const alt = "SnipAlert, alertes pour les nouvelles annonces Vinted";
export const size = {
    width: 1200,
    height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
    return new ImageResponse(
        <div
            style={{
                background: "#14161f",
                color: "#ffffff",
                display: "flex",
                flexDirection: "column",
                height: "100%",
                justifyContent: "center",
                padding: "0 90px",
                width: "100%",
            }}
        >
            <div
                style={{
                    alignItems: "center",
                    display: "flex",
                    fontSize: 62,
                    fontWeight: 800,
                    gap: 10,
                    letterSpacing: "-2.5px",
                }}
            >
                Snip
                <div
                    style={{
                        background: "#ff6a2b",
                        borderRadius: 16,
                        color: "#14161f",
                        display: "flex",
                        padding: "2px 18px 8px",
                    }}
                >
                    Alert
                </div>
            </div>
            <div
                style={{
                    display: "flex",
                    fontSize: 78,
                    fontWeight: 800,
                    letterSpacing: "-3px",
                    lineHeight: 1.05,
                    marginTop: 56,
                    maxWidth: 980,
                }}
            >
                Les bonnes affaires, avant tout le monde.
            </div>
        </div>,
        size,
    );
}
