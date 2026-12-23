import { Outlet } from "react-router-dom";
import BarreNavigation from "./BarreNavigation";
import PiedDePage from "./PiedDePage";
import AssistantIA from "../assistant/AssistantIA";

export default function LayoutPrincipal() {
  return (
    <div className="flex min-h-screen flex-col">
      <BarreNavigation />
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>
      <PiedDePage />
      <AssistantIA />
    </div>
  );
}