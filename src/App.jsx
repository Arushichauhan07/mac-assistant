
import { useState } from "react";
import useChats from "./hooks/useChats";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ChatThread from "./components/ChatThread";
import Composer from "./components/Composer";

export default function App() {
  const c = useChats();
  const [menu, setMenu] = useState(false);

  return (
    <div className="mac">
      <Sidebar
        open={menu}
        chats={c.chats}
        activeId={c.activeId}
        onNew={() => {
          c.startChat();
          setMenu(false);
        }}
        onSelect={(id) => {
          c.select(id);
          setMenu(false);
        }}
        onDelete={c.deleteChat}
      />

      <main>
        <Header
          app={c.chat?.app}
          menuOpen={menu}
          onMenu={() => setMenu(!menu)}
          onApp={c.setApp}
        />

        <ChatThread {...c} />

        <Composer
          {...c}
          onSend={c.send}
          onStop={c.stop}
        />
      </main>
    </div>
  );
}
