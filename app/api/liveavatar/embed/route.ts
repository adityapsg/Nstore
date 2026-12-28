//nothing, just testing
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST() {
  try {
    const apiKey = process.env.LIVEAVATAR_API_KEY;
    const avatarId = process.env.LIVEAVATAR_AVATAR_ID;
    const contextId = process.env.LIVEAVATAR_CONTEXT_ID;
    const sandbox = process.env.LIVEAVATAR_SANDBOX === "true";

    // 1. Validate environment variables
    if (!apiKey || !avatarId || !contextId) {
      return NextResponse.json(
        {
          error: "LiveAvatar environment variables are missing.",
          missing: {
            apiKey: !apiKey,
            avatarId: !avatarId,
            contextId: !contextId,
          },
        },
        { status: 500 }
      );
    }

    console.log("=================================");
    console.log("LIVEAVATAR EMBED DIAGNOSTICS");
    console.log("Avatar ID:", avatarId);
    console.log("Context ID:", contextId);
    console.log("Sandbox:", sandbox);
    console.log("API Key configured:", Boolean(apiKey));
    console.log("=================================");

    // 2. Check whether the API key can access the context
    let contextAccessible = false;

    try {
      const contextCheck = await fetch(
        `https://api.liveavatar.com/v1/contexts/${contextId}`,
        {
          method: "GET",
          headers: {
            "X-API-KEY": apiKey,
            accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const contextResult = await contextCheck.json();

      console.log(
        "LIVEAVATAR CONTEXT CHECK:",
        JSON.stringify(
          {
            status: contextCheck.status,
            response: contextResult,
          },
          null,
          2
        )
      );

      contextAccessible = contextCheck.ok;

    } catch (contextError) {
      console.error(
        "Context diagnostic request failed:",
        contextError
      );
    }

    // 3. Create LiveAvatar embedding
    const response = await fetch(
      "https://api.liveavatar.com/v2/embeddings",
      {
        method: "POST",
        headers: {
          "X-API-KEY": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          avatar_id: avatarId,
          context_id: contextId,
          is_sandbox: sandbox,
        }),
        cache: "no-store",
      }
    );

    const result = await response.json();

    // 4. Handle LiveAvatar API errors
    if (!response.ok) {
      console.error(
        "LIVEAVATAR EMBEDDING ERROR:",
        JSON.stringify(
          {
            status: response.status,
            response: result,
            contextAccessible,
            sandbox,
          },
          null,
          2
        )
      );

      return NextResponse.json(
        {
          error:
            result?.data?.[0]?.message ||
            result?.message ||
            "Unable to create LiveAvatar embed.",

          details: result?.data || null,

          diagnostics: {
            contextAccessible,
            sandbox,
            avatarId,
            contextId,
          },
        },
        { status: response.status }
      );
    }

    // 5. Validate embed URL
    const embedUrl = result?.data?.url;

    if (
      typeof embedUrl !== "string" ||
      !embedUrl.startsWith(
        "https://embed.liveavatar.com/v1/"
      )
    ) {
      console.error(
        "INVALID LIVEAVATAR EMBED RESPONSE:",
        JSON.stringify(result, null, 2)
      );

      return NextResponse.json(
        {
          error: "LiveAvatar returned an invalid embed URL.",
        },
        { status: 502 }
      );
    }

    // 6. Return embed URL to frontend
    console.log("LIVEAVATAR EMBED CREATED SUCCESSFULLY");

    return NextResponse.json({
      url: embedUrl,
    });

  } catch (error) {
    console.error("LIVEAVATAR INTERNAL ERROR:", error);

    return NextResponse.json(
      {
        error:
          "Internal server error while connecting to LiveAvatar.",
      },
      { status: 500 }
    );
  }
}
