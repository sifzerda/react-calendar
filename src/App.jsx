// src/App.jsx
import { CalendarDays } from "lucide-react";
import Calendar from "./components/Calendar";
import useAppearance from "./hooks/useAppearance";

export default function App() {
  useAppearance();

  return (
    <main className="min-h-screen bg-app-background text-app-text">
      <div className="mx-auto w-full max-w-[1600px] px-2 py-4 sm:px-6 sm:py-8 lg:px-8">
        <header className="mb-5 sm:mb-8">
          <div className="flex items-center gap-3">
            <CalendarDays size={30} className="shrink-0 text-accent-text" />

            <h1 className="text-xl font-semibold tracking-tight sm:text-3xl">
              Availability Calendar
            </h1>
          </div>

          <p className="mt-2 text-xs text-app-muted sm:text-sm">
            View and share everyone's availability in one calendar.
          </p>
        </header>

        <Calendar />
      </div>
    </main>
  );
}