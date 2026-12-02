// src/components/UserInput.jsx

import { UserRound } from "lucide-react";
import useUserStore from "../store/useUserStore";
import useAvailabilityStore from "../store/useAvailabilityStore";

export default function UserInput() {
  const name = useUserStore((s) => s.name);
  const userId = useUserStore((s) => s.userId);
  const setName = useUserStore((s) => s.setName);
  const renameUser = useAvailabilityStore((s) => s.renameUser);

  function commitName() {
    setName(name.trim());
    renameUser(userId, name);
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="user-name" className="text-sm font-medium text-gray-700">
        Your name
      </label>

      <div className="flex max-w-sm items-center gap-3 rounded-lg border border-gray-300 bg-white px-3">
        <UserRound size={18} className="shrink-0 text-gray-500" />

        <input
          id="user-name"
          type="text"
          value={name}
          maxLength={40}
          placeholder="Enter your name"
          onChange={(e) => setName(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          autoComplete="nickname"
          className="min-w-0 w-full bg-transparent py-3 text-sm outline-none"
        />
      </div>
    </div>
  );
}