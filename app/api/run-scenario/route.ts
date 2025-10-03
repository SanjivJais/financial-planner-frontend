import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Optional: enforce a basic origin check (helps prevent abuse)
    const origin = req.headers.get("origin") || "";
    const allowedOrigin = process.env.APP_ORIGIN;
    if (allowedOrigin && origin !== allowedOrigin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Forward payload to AWS Lambda
    const lambdaUrl = process.env.LAMBDA_INVOKE_URL;
    if (!lambdaUrl) {
      return NextResponse.json(
        { error: "Server misconfigured: missing LAMBDA_INVOKE_URL" },
        { status: 500 }
      );
    }

    const lambdaRes = await fetch(lambdaUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const contentType = lambdaRes.headers.get("content-type") || "";
    const status = lambdaRes.status;

    if (contentType.includes("application/json")) {
      const data = await lambdaRes.json();
      return NextResponse.json(data, { status });
    } else {
      const text = await lambdaRes.text();
      return new NextResponse(text, {
        status,
        headers: { "Content-Type": contentType || "text/plain" },
      });
    }
  } catch (err) {
    console.error("Proxy error:", err);
    return NextResponse.json(
      { error: "Failed to contact compute service" },
      { status: 502 }
    );
  }
}
