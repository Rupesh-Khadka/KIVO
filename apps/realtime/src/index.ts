import {
  conversationEventSchema,
  REALTIME_AUDIENCE,
  type RealtimeTokenClaims,
  realtimeTokenClaimsSchema,
  workspaceEventSchema,
} from "@kivo/shared/realtime";
import { jwtVerify } from "jose";
import { routePartykitRequest, Server } from "partyserver";
import type { ZodType } from "zod";

interface Env extends Cloudflare.Env {
  Workspace: DurableObjectNamespace<Workspace>;
  Conversation: DurableObjectNamespace<Conversation>;
  /** Verifies the tokens that open sockets. Shared with apps/web. */
  REALTIME_TOKEN_SECRET: string;
  /** Lets apps/web publish events. Shared with apps/web. */
  REALTIME_PUBLISH_SECRET: string;
}

const encoder = new TextEncoder();

/** Compares digests, so neither content nor length leaks through timing. */
async function sameSecret(given: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all(
    [given, expected].map((value) =>
      crypto.subtle.digest("SHA-256", encoder.encode(value)),
    ),
  );
  return crypto.subtle.timingSafeEqual(a!, b!);
}

/**
 * A room only delivers. Every event is already saved in Postgres, and clients
 * reload from the API when they reconnect.
 */
abstract class Room extends Server<Env> {
  static override options = { hibernate: true };

  /** What may be published here. */
  protected abstract readonly events: ZodType;

  // Clients only listen here, so anything they send is ignored.
  override onMessage() {}

  /** `POST` publishes one event. The secret was checked before routing. */
  override async onRequest(request: Request): Promise<Response> {
    const body: unknown = await request.json().catch(() => null);
    const event = this.events.safeParse(body);
    if (!event.success) return new Response("Invalid event", { status: 400 });
    this.broadcast(JSON.stringify(event.data));
    return new Response(null, { status: 204 });
  }
}

/** Room name = workspace id: inbox updates for its owner. */
export class Workspace extends Room {
  protected readonly events = workspaceEventSchema;
}

/** Room name = conversation id: what its visitor sees. */
export class Conversation extends Room {
  protected readonly events = conversationEventSchema;
}

/** The one room a token opens, as `<class>/<name>`. */
function roomOf(claims: RealtimeTokenClaims): string {
  return claims.role === "owner"
    ? `Workspace/${claims.workspaceId}`
    : `Conversation/${claims.conversationId}`;
}

/** A socket needs a valid token for exactly this room. */
async function checkToken(
  request: Request,
  room: string,
  env: Env,
): Promise<Response | undefined> {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  try {
    const { payload } = await jwtVerify(
      token,
      encoder.encode(env.REALTIME_TOKEN_SECRET),
      { audience: REALTIME_AUDIENCE, algorithms: ["HS256"] },
    );
    const claims = realtimeTokenClaimsSchema.safeParse(payload);
    if (!claims.success || roomOf(claims.data) !== room) {
      return new Response("Forbidden", { status: 403 });
    }
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }
}

/** Plain HTTP is only for apps/web publishing an event. */
async function checkPublisher(
  request: Request,
  env: Env,
): Promise<Response | undefined> {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }
  const given = request.headers.get("authorization") ?? "";
  if (!(await sameSecret(given, `Bearer ${env.REALTIME_PUBLISH_SECRET}`))) {
    return new Response("Unauthorized", { status: 401 });
  }
}

export default {
  async fetch(request, env) {
    if (!env.REALTIME_TOKEN_SECRET || !env.REALTIME_PUBLISH_SECRET) {
      return new Response("Realtime secrets are not set", { status: 500 });
    }
    return (
      (await routePartykitRequest(request, env, {
        onBeforeConnect: (req, { className, name }) =>
          checkToken(req, `${className}/${name}`, env),
        onBeforeRequest: (req) => checkPublisher(req, env),
      })) ?? new Response("Not found", { status: 404 })
    );
  },
} satisfies ExportedHandler<Env>;
