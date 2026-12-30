import { Metadata } from "next";
import { ChatsClient } from "./client";

export const metadata: Metadata = {
    title: "Chats | SnipAlert",
    description:
        "View your linked Vinted chats and reply directly from SnipAlert.",
};

export default function ChatsPage() {
    return <ChatsClient />;
}
