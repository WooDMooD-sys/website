export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isHttp = url.protocol === "http:";
    const isWww = url.hostname === "www.connectwoodmood.com";

    if (isHttp || isWww) {
      url.protocol = "https:";
      url.hostname = "connectwoodmood.com";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/produits" || url.pathname === "/produits.html" || url.pathname === "/produits/") {
      url.pathname = "/poele-a-bois-automatique";
      return Response.redirect(url.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
