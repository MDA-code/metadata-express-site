// Anonymous visit and click counts for Metadata Express.
// No cookies; nothing that identifies you is stored.
(function () {
  // Only the real site counts: a copy opened on this computer, a preview
  // or a test never sends anything.
  if (!/(^|\.)metadataexpress\.com$/.test(location.hostname)) return;
  var URL_ = "https://metadata-express-license.metadata-express-license.workers.dev/hit";

  function send(data) {
    try {
      var body = new Blob([JSON.stringify(data)], { type: "text/plain" });
      if (!(navigator.sendBeacon && navigator.sendBeacon(URL_, body))) {
        fetch(URL_, { method: "POST", body: body, keepalive: true, mode: "no-cors" });
      }
    } catch (e) {}
  }

  var page = location.pathname.replace(/^.*\/metadata-express-site/, "") || "/";
  if (page === "" || page.endsWith("/")) page += "index.html";

  send({ page: page.replace(/^\//, ""), ref: document.referrer });

  // Links we post carry a label: where it was posted, and which campaign.
  // Only the places and campaigns listed here count, so a label can never
  // stand for a person. The label stays in this tab, so that a click on an
  // installer or checkout can be counted for it.
  var PLACES = {
    "instagram/creative": ["ig-cr", "bio dm story reel"],
    "instagram/mdx": ["ig-mdx", "bio dm story reel"],
    "tiktok/": ["tt", "bio dm"],
    "linkedin/": ["li", "profile post dm"],
    "youtube/": ["yt", "profile video"],
    "reddit/": ["rd", "profile post"]
  };
  var CAMPAIGNS = "january-launch gamebook-demo photo-tagging basketball-season student-discount spring-football";
  var label = "";
  try { label = sessionStorage.getItem("mx-link") || ""; } catch (e) {}
  try {
    var query = new URLSearchParams(location.search);
    var listed = function (list, name) { return !!name && list.split(" ").indexOf(name) !== -1; };
    var place = PLACES[query.get("utm_source") + "/" + (query.get("utm_content") || "")];
    if (place && listed(place[1], query.get("utm_medium"))) {
      var campaign = query.get("utm_campaign");
      var arrived = place[0] + "-" + query.get("utm_medium") + (listed(CAMPAIGNS, campaign) ? ":" + campaign : "");
      if (arrived !== label) {
        label = arrived;
        try { sessionStorage.setItem("mx-link", label); } catch (e) {}
        send({ event: "c:v:" + label });
      }
    }
  } catch (e) {}

  window.mxTrack = function (event) { send({ event: event }); };

  document.addEventListener("click", function (e) {
    var link = e.target.closest && e.target.closest("a");
    if (!link) return;
    var href = link.getAttribute("href") || "";
    if (link.dataset.checkout) {
      send({ event: "subscribe_" + link.dataset.checkout });
      if (label) send({ event: "c:k:" + label });
    }
    else if (href.indexOf("/releases/latest/download/") !== -1) {
      // Every installer counts as a download, and which one is kept too.
      var kind = (href.indexOf(".exe") !== -1 ? "windows" : "mac") + (href.indexOf("NoAI") !== -1 ? "_noai" : "");
      send({ event: "download" });
      send({ event: "download_" + kind });
      if (label) send({ event: "c:i:" + label });
    }
    else if (href.indexOf("billing.stripe.com") !== -1) send({ event: "manage_subscription" });
  }, true);
})();
