import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Hält die Supabase-Session-Cookies frisch (Next.js 16: `middleware.ts`
 * heißt jetzt `proxy.ts`, Funktion `proxy` statt `middleware` — sonst
 * identisches Verhalten). Ohne konfiguriertes Supabase-Projekt ein No-Op,
 * damit die App auch ohne Auth-Setup normal läuft.
 */
// Die alte Vercel-Standardadresse von vor dem Umzug auf noggl.games --
// leitet dauerhaft weiter, damit niemand versehentlich auf der alten
// Adresse landet (Preview-Deployments haben andere *.vercel.app-Hosts
// und sind davon nicht betroffen, nur dieser exakte Hostname).
const OLD_HOST = "wissensfunke.vercel.app";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.hostname === OLD_HOST) {
    const url = request.nextUrl.clone();
    url.protocol = "https";
    url.hostname = "noggl.games";
    url.port = "";
    return NextResponse.redirect(url, 308);
  }

  let response = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Validiert den Access-Token gegen den Supabase-Auth-Server und erneuert
  // ihn bei Bedarf — deshalb getUser(), nicht das ungeprüfte getSession().
  await supabase.auth.getUser();

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
