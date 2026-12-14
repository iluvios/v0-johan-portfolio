/* Shared by the offline reader, editorial export and validation. No network or allocation. */
const energyReview = (() => {
  const cash = (value, lang) =>
    "US$" + value.toLocaleString(lang === "es" ? "es-CO" : "en-US", { useGrouping: "always" });
  function terms(offer, lang) {
    const inline = {
      fee: cash(offer.monthlyFee, lang),
      months: String(offer.siteMonths),
      total: cash(offer.monthlyFee * offer.siteMonths, lang),
      project: offer.oneProject ? cash(offer.oneProject.startingFee, lang) : undefined,
    };
    return (value) =>
      value.replace(/\{\{(\w+)\}\}/g, (match, name) => {
        if (inline[name] === undefined || !Object.hasOwn(inline, name))
          throw Error("Unknown copy token " + name);
        return inline[name];
      });
  }

  function local(data, lang) {
    const fill = terms(data.offer, lang);
    const render = (obj) =>
      JSON.parse(JSON.stringify(obj), (_, v) => (typeof v === "string" ? fill(v) : v));
    const team = render(data.offer[lang]);
    // Single projects are an internal pricing option, outside the monthly team preview.
    delete team.project;
    return {
      shared: data.home.shared[lang],
      offer: team,
      channels: render(data.channels[lang]),
      proof: data.proof.projects.find((p) => p.id === data.proof.featured)[lang],
      siteTrack: data.audiences.siteTrack[lang],
      segments: data.audiences.segments.map((item) => ({ id: item.id, ...item[lang] })),
    };
  }

  // Only the title is variable in headline mode. A creative review can also
  // compare entire story packages or isolate the visual and its alt text.
  function compose(data, lang, route, storyId, mode, imageId = "common") {
    const ref = data.home.stories.find((s) => s.id === storyId);
    const shared = data.home.shared[lang];
    const base = local(data, lang);
    const art = mode === "headline" ? "common" : mode === "story" ? ref.art : imageId;
    const description =
      art === "common" ? shared.alt : data.home.stories.find((s) => s.art === art)[lang].alt;
    const copy = mode === "headline" ? shared : ref[lang];
    const { intro, bridge, problem, answer } = copy;
    const sections = base.segments.filter((s) => route === "all" || s.id === route);
    if (!sections.length || !["headline", "story", "art"].includes(mode)) throw Error("Invalid preview");
    return {
      role: shared.role,
      title: ref[lang].title,
      intro,
      art,
      description,
      cta: shared.cta,
      secondary: shared.secondary,
      bridge,
      problem,
      answer,
      examples: sections,
      proof: base.proof,
      offer: base.offer,
      month: base.siteTrack,
      faq: base.channels.faq,
      contact: base.channels.contact,
    };
  }

  // Equal allocation, two independent proportions, two-sided alpha .05,
  // power .80. Approximation for planning only. Inputs in percent.
  function size(a, b) {
    if (![a, b].every((n) => Number.isFinite(n) && n > 0 && n < 100) || b <= a) return null;
    const p = a / 100,
      q = b / 100,
      m = (p + q) / 2;
    return Math.ceil(
      ((1.95996398454 * Math.sqrt(2 * m * (1 - m)) + 0.84162123357 * Math.sqrt(p * (1 - p) + q * (1 - q))) /
        (q - p)) **
        2,
    );
  }

  function schedule(plan, n, traffic) {
    if (!n || !Number.isFinite(traffic) || traffic <= 0) return null;
    const weeks = Math.max(plan.minFullWeeks, Math.ceil((((n * 2) / traffic) * 365.25) / 12 / 7));
    return {
      weeks,
      days: weeks * 7 + plan.windowDays + plan.reviewLagDays,
      feasible: weeks <= plan.maxEnrollmentWeeks,
    };
  }
  function capacity(offer, hours) {
    const sum = (arr) => arr.reduce((total, [, h]) => total + h, 0);
    const plan = sum(hours.recurring);
    const setup = sum(hours.once);
    const buffered = (h) => +(h * (1 + hours.reserveFraction)).toFixed(1);
    const normal = buffered(plan);
    const build = buffered(plan + setup);
    const term = buffered(offer.siteMonths * plan + setup);
    return {
      plan,
      setup,
      normal,
      build,
      term,
      perHour: +((offer.monthlyFee * offer.siteMonths) / term).toFixed(2),
    };
  }
  return { cash, terms, local, compose, size, schedule, capacity };
})();
if (typeof module !== "undefined") module.exports = energyReview;
