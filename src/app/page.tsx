import { ChessBoard } from '@/components/chess-board';

export default function Home() {
  return (
    <main id="main-content" className="min-h-screen px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <header className="game-enter max-w-2xl">
          <p className="font-heading text-primary text-sm font-semibold tracking-[0.18em] uppercase">
            Board & Move
          </p>
          <h1 className="font-heading mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            A quiet board for a good game.
          </h1>
          <p className="text-muted-foreground mt-4 max-w-xl text-base leading-7">
            Two players. One board. Make your move and let the position do the talking.
          </p>
        </header>
        <ChessBoard />
      </div>
    </main>
  );
}
