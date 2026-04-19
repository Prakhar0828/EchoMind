import { HomeRecorder } from "@/components/HomeRecorder";
import { SessionLibrary } from "@/components/SessionLibrary";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
      <HomeRecorder />
      <SessionLibrary />
    </main>
  );
}
