import { NextResponse } from "next/server";
import { getOrCreateSessionId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { parseUserNumbers, generateUniqueRandomNumbers, scoreGame } from "@/lib/engine";

export async function POST(req: Request) {
  try {
    const sessionId = await getOrCreateSessionId();
    const body = (await req.json()) as { input: string };

    const userNumbers = parseUserNumbers(body?.input ?? "");
    const aiNumbers = generateUniqueRandomNumbers(userNumbers.length);
    const result = scoreGame(userNumbers, aiNumbers);

    const game = await prisma.game.create({
      data: {
        sessionId,
        userNumbers,
        aiNumbers: result.aiNumbers,
        exactHits: result.exactHits,
        overlapHits: result.overlapHits,
        points: result.points,
        aiInstantWin: result.aiInstantWin,
      },
    });

    return NextResponse.json({
      gameId: game.id,
      ...result,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
