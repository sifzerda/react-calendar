import Calendar from "./components/Calendar";

export default function App() {
  return (
    <main className="min-h-screen bg-gray-100 p-3 sm:p-6">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-6">
          <h1 className="text-2xl font-bold sm:text-3xl">
            Availability Calendar
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Coordinate everyone's availability in one place.
          </p>
        </div>

        <Calendar />
      </div>
    </main>
  );
}