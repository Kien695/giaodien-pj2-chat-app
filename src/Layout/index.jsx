import React, { useEffect } from "react";
import SideBarUser from "../Components/SidebarUser";
import { Outlet, useParams } from "react-router-dom";
import { socket } from "../socket.js";
import { useMatch } from "react-router-dom";
import { useSelector } from "react-redux";
import { isActivePlus } from "../utils/aiPlan";

export default function Layout() {
  const { roomChatId } = useParams();
  const hasPlus = useSelector(isCurrentUserPlus);

  const isChatDetail = useMatch("/chat/:id");

  // Join the active room now and again after every authenticated reconnect.
  useEffect(() => {
    if (!roomChatId) return;

    const joinActiveRoom = () => {
      socket.emit("JOIN_ROOM", { roomChatId });
    };

    if (socket.connected) joinActiveRoom();
    socket.on("connect", joinActiveRoom);

    return () => {
      socket.off("connect", joinActiveRoom);
    };
  }, [roomChatId]);

  return (
    <div className={`app-shell plus-shell flex h-screen max-h-screen overflow-hidden ${hasPlus ? "plus-theme" : ""}`}>
      <span
        aria-hidden="true"
        className={`plus-shell-accent bg-gradient-to-r from-blue-500 via-purple-500 to-pink-400 ${hasPlus ? "animate-gradient-flow" : ""}`}
      />
      <SideBarUser hideBottomNav={!!isChatDetail} />
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}

const isCurrentUserPlus = (state) => isActivePlus(state.user);
