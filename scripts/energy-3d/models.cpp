#include "mesh.hpp"

namespace em {
constexpr int sides[] = {-1, 1};
constexpr float posts[] = {-1.41f, 1.41f, -.28f, .665f};
// Dimensions come from the six bars in the agency vector. Layered finishes
// share the same pivots so all three strata move as a single piece.
void symbol(V pos, float width, float depth, Surface finish, int firstPart = 0, float inset = 0) {
    const float k = width / 400;
    for (int i = 0; i < 6; ++i) {
        bool h = i < 3;
        float x = h ? 86.f : 218.f + 76.f * (i - 3), y = h ? 30.f + 76.f * i : 106.f;
        block(pos + V{(x - 200 + .094f * (106 - y)) * k, (106 - y) * k, 0},
              k * (h ? 172 : 60) - 2 * inset, k * (h ? 60 : 212) - 2 * inset, depth, 17 * k - inset,
              min(10 * k, depth * .38f), finish, .094f, firstPart ? firstPart + i : -1);
    }
}
void cursor() {
    V2 outline[] = {{-1.021f, 1.733f}, {1.545f, .031f},  {.397f, -.147f},  {1.075f, -1.295f},
                    {.423f, -1.675f},  {-.221f, -.499f}, {-.968f, -1.154f}};
    Path path = polygon(outline, .231f, 10);
    auto slice = [&](float z, float scale, float d, float bevel, Surface m) {
        Scope t(transform({0, 0, z}, O, scale));
        extrude(path, d, bevel, m, 7);
    };
    slice(-.105f, 1, .445f, .061f, Nickel);
    slice(.126f, .998f, .052f, .018f, Beam);
    slice(.217f, .984f, .148f, .04f, Glass);
    slice(.319f, .896f, .083f, .031f, Mirror);
    slice(.418f, .844f, .166f, .057f, Enamel);
    symbol({-.302f, .313f, .494f}, .646f, .025f, Inlay);
    // The three pulse marks appear only during the click gesture.
    for (int i = 0; i < 3; i++) {
        Scope ray(transform({-.988f, 1.716f, .16f}, {0, 0, -.41f + .91f * i}), 1);
        block({0, .433f, 0}, .049f, .411f, .049f, .024f, .014f, Inlay);
    }
}
void campaigns() {
    V2 outer[] = {{.011f, -1.497f}, {.307f, -1.494f}, {.388f, -1.466f}, {.441f, -1.411f},
                  {.458f, -1.309f}, {.508f, -.723f},  {.516f, -.44f},   {.59f, .081f},
                  {.681f, .39f},    {.769f, .592f},   {.912f, .872f},   {1.092f, 1.077f},
                  {1.105f, 1.103f}};
    V2 inner[] = {{1.1f, 1.10f},  {1.019f, 1.048f}, {.832f, .817f}, {.654f, .475f},
                  {.523f, .134f}, {.466f, -.205f},  {.293f, -.323f}};
    V2 driver[] = {{.374f, -.32f},  {.318f, -.19f}, {.222f, .633f}, {.236f, 1.f},
                   {.213f, 1.081f}, {.161f, 1.1f},  {.003f, 1.1f}};
    lathe(outer, 13, 96, Enamel);
    lathe(inner, 7, 96, Nickel);
    lathe(driver, 7, 64, Enamel);
    auto lip = [](float z, float r, float d, Surface m) { torus({0, 0, z}, r, d, m, 96); };
    lip(1.11f, 1.11f, .093f, Nickel);
    lip(1.145f, 1.149f, .061f, Glass);
    lip(1.204f, 1.114f, .016f, Inlay);
    lip(1.145f, 1.035f, .017f, Beam);
    lip(1.083f, .188f, .033f, Nickel);
    lip(1.111f, .142f, .02f, Beam);
    lip(.707f, .841f, .024f, Nickel);
    lip(.662f, .823f, .01f, Beam);
    lip(-.45f, .519f, .044f, Nickel);
    lip(-.53f, .515f, .021f, Inlay);
    for (int i = 0; i < 10; i++)
        torus({0, 0, -.72f - i * .055f}, .508f - i * .004f, .021f, Rubber, 54, 6);
    lip(-1.289f, .462f, .014f, Warm);
    {
        Scope pivot(transform({0, -.947f, -.712f}, {.272f, 0, 0}));
        block(O, .455f, 1.442f, .515f, .13f, .095f, Nickel);
        block({0, -.162f, 0}, .467f, .851f, .532f, .098f, .053f, Rubber);
        block({0, -.636f, 0}, .436f, .081f, .503f, .035f, .029f, Beam);
        block({0, .279f, .283f}, .326f, .292f, .169f, .065f, .042f, Warm, 0, 3);
    }
    for (int i = 1; i <= 4; i++) {
        if (i == 3)
            continue; // part 3 is the trigger
        Scope ring({}, i);
        torus(O, 1.112f, .0095f, Echo, 96, 6);
    }
}
void storefront() {
    block({0, 0, -.21f}, 3.46f, 2.75f, .731f, .246f, .097f, Nickel);
    block({0, 0, .056f}, 3.4f, 2.621f, .442f, .208f, .084f, Enamel);
    block({0, -.291f, .269f}, 3.132f, 1.713f, .089f, .124f, .04f, Warm);
    for (int s : sides)
        block({s * .721f, -.268f, .362f}, 1.345f, 1.673f, .111f, .08f, .042f, Window);
    for (float x : posts)
        block({x, -.301f, .432f}, .056f, 1.775f, .126f, .025f, .014f, Nickel);
    block({0, -1.12f, .452f}, 3.25f, .26f, .264f, .048f, .036f, Enamel);
    block({0, -1.265f, .565f}, 3.492f, .142f, .713f, .063f, .052f, Nickel);
    block({0, -1.263f, .921f}, 3.238f, .026f, .016f, .012f, .006f, Inlay);
    for (int i = 0; i < 3; ++i)
        ball({-1.36f + i * .213f, 1.082f, .297f}, .069f, i == 0 ? Warm : i == 1 ? Pearl : Inlay);
    block({.19f, 1.089f, .282f}, 1.13f, .065f, .042f, .031f, .015f, Nickel);
    block({.191f, -.368f, .429f}, .951f, 1.776f, .218f, .061f, .039f, Warm);
    {
        // Local origin lies on the hinge.
        Scope door({}, 1);
        block({.463f, 0, 0}, .931f, 1.78f, .106f, .064f, .043f, Enamel);
        block({.467f, .12f, .052f}, .758f, 1.212f, .056f, .046f, .025f, Glass);
        block({.831f, -.031f, .124f}, .044f, .385f, .068f, .021f, .015f, Nickel);
    }
    for (int i = 0; i < 9; i++) {
        float x = (i - 4) * .371f;
        auto mat = i % 2 ? Pearl : Enamel;
        // A quarter ellipse is swept out above each circular fabric scallop.
        for (int j = 0; j <= 18; j++) {
            float t = j * pi / 36;
            V norm = normal({0, cosine(t) * .772f, sine(t) * .39f});
            int v = mesh.count;
            for (int s : sides)
                mesh.vertex({x + s * .185f, .53f + .394f * cosine(t), .263f + .78f * sine(t)}, norm,
                            mat);
            if (j)
                mesh.quad(v - 2, v, v + 1, v - 1);
        }
        Path flap;
        flap.add({-.184f, .123f});
        for (int k = 0; k <= 24; ++k)
            flap.add({-.184f * cosine(k * pi / 24), -.184f * sine(k * pi / 24)});
        flap.add({.184f, .123f});
        Scope section(transform({x, .426f, 1.021f}));
        extrude(flap, .073f, .014f, mat);
    }
    {
        Scope sign({}, 2);
        block({0, 0, 0}, .718f, .462f, .062f, .08f, .025f, Rubber);
        symbol({0, 0, .033f}, .478f, .022f, Inlay);
        // Reverse of the hanging sign. Its check reads correctly after a half turn.
        line({.136f, .003f, -.036f}, {.039f, -.095f, -.036f}, .027f, Inlay);
        line({.039f, -.095f, -.036f}, {-.133f, .103f, -.036f}, .027f, Inlay);
        for (int s : sides)
            line({s * .26f, .206f, 0}, {s * .142f, .746f, 0}, .008f, Nickel);
    }
}
void balloon(float w, float h, float radius, Surface a, Surface b, Surface c, float side) {
    Path path;
    for (int j = 0; j < 4; ++j) {
        for (int i = 0; i <= 16; ++i) {
            float t = pi * .5f * (j + i / 16.f);
            float x = (j == 0 || j == 3 ? 1.f : -1.f) * (.5f * w - radius) + radius * cosine(t);
            float y = (j < 2 ? 1.f : -1.f) * (.5f * h - radius) + radius * sine(t);
            path.add({x * side, y});
        }
        if (j == 2) {
            V2 corners[] = {{-.5f * w + radius, -.5f * h},
                            {-.151f * w, -.5f * h},
                            {-.253f * w, -.766f * h},
                            {.074f * w, -.5f * h},
                            {.5f * w - radius, -.5f * h}};
            for (auto &p : corners)
                p.x *= side;
            for (int k = 1; k < 4; k++)
                path.rounded(corners[k], corners[k - 1], corners[k + 1], k == 2 ? .166f : .09f, 6);
        }
    }
    path.orient();
    extrude(path, .481f, .023f, a);
    {
        Scope layer(transform({0, 0, .233f}, O, .971f));
        extrude(path, .073f, .023f, b);
    }
    {
        Scope layer(transform({0, 0, .324f}, O, .92f));
        extrude(path, .164f, .022f, c);
    }
}
void reply() {
    {
        Scope front({}, 1);
        balloon(2.67f, 1.736f, .651f, Glass, Beam, Enamel, 1);
        for (int i = 0; i < 3; i++) {
            Scope dot({}, 3 + i);
            torus({.575f * (i - 1), .024f, .41f}, .194f, .019f, Nickel, 48);
            ball({.575f * (i - 1), .024f, .416f}, .162f, Inlay, 3 + i, 32);
        }
        Scope tick({}, 6);
        line({-.311f, .031f, .437f}, {-.102f, -.178f, .437f}, .063f, Inlay);
        line({-.102f, -.178f, .437f}, {.306f, .254f, .437f}, .063f, Inlay);
    }
    {
        Scope back({}, 2);
        balloon(2.483f, 1.523f, .576f, Nickel, Inlay, Glass, -1);
        for (int i = 0; i < 2; i++) {
            float w = 1.471f - .489f * i;
            block({-.72f + w / 2, .176f - .35f * i, .426f}, w, .116f, .094f, .056f, .035f, Pearl);
        }
    }
}
void plane(int part) {
    Scope turn({}, part);
    const V nose = {1.93f, .035f, 0};
    for (int s : sides) {
        V back = {-1.69f, .145f, s * 1.25f}, spine = {-.85f, -.024f, s * .037f},
          keel = {-.86f, -.838f, s * .012f};
        mesh.triangle(nose, spine, back, s == 1 ? Nickel : Pearl);
        mesh.triangle(nose, keel, spine, Enamel);
        line(back, nose, .014f, s == 1 ? Beam : Warm);
        line(back, spine, .009f, s == 1 ? Warm : Inlay);
        line(keel, nose, .011f, Beam);
        line(spine, nose, .008f, Nickel);
        for (int i = 0; i < 3; i++) {
            auto spot = [&](float u, float v) {
                return back * (1 - u - v) + nose * u + spine * v + V{0, .005f, 0};
            };
            float v = .13f + .086f * i;
            mesh.face(spot(.093f, v), spot(.166f, v), spot(.166f, v + .055f), spot(.093f, v + .055f),
                      Enamel);
        }
    }
}
void follow() {
    for (int i = 1; i <= 3; ++i)
        plane(i);
}

V roll(float x, float t, float raise = 0) {
    return {x, 1.044f - t + .052f * sine(t * 1.63f),
            .623f + .395f * sine(.109f + tau * t / 2.7f) + .093f * t + .068f * cosine(2.8f * x) + raise};
}
void stamp(float left, float right, float start, float end, Surface m, int rows = 3, int columns = 8) {
    for (int i = 0; i <= rows; i++) {
        float t = start + (end - start) * i / rows;
        int v = mesh.count;
        for (int j = 0; j <= columns; j++) {
            float x = left + (right - left) * j / columns;
            float perforation = m == Paper && i == rows && j % 2 ? .058f : 0.f;
            V n = cross(roll(x, t + .002f) - roll(x, t), roll(x + .002f, t) - roll(x, t));
            mesh.vertex(roll(x, t + perforation, m == Paper ? 0 : .009f), n, m);
            int b = v + j;
            if (i && j)
                mesh.quad(b - columns - 2, b - 1, b, b - columns - 1);
        }
    }
}
void tracking() {
    block({0, 1.132f, .111f}, 2.621f, .683f, .855f, .237f, .141f, Enamel);
    block({0, 1.12f, .514f}, 2.499f, .612f, .184f, .19f, .079f, Nickel);
    block({0, 1.043f, .605f}, 2.13f, .142f, .107f, .061f, .023f, Rubber);
    block({.808f, 1.28f, .621f}, .296f, .048f, .036f, .018f, .008f, Beam);
    symbol({-.79f, 1.274f, .611f}, .339f, .026f, Inlay);
    Scope flex({}, 1);
    stamp(-.932f, .932f, 0, 2.563f, Paper, 112, 64);
    for (int i = 0; i < 16; i++)
        stamp(i * .093f - .723f, i * .093f - .683f, 1.347f, 1.37f, Ink);
    for (int j = 0; j < 3; j++) {
        float y = 1.531f + .154f * j;
        stamp(-.676f, .142f - .137f * j, y, y + .056f, Ink, 3, 28);
        stamp(.332f + .036f * j, .697f, y, y + .056f, Ink, 3, 16);
    }
    float x = -.69f;
    for (int i = 0; i < 30; i++) {
        float w = .014f * (1 + ((i * i + 2 * i) % 5));
        stamp(x, x + w, 2.085f, 2.33f, Ink, 12, 2);
        x += w + .014f + .006f * (i % 3);
        if (x > .676f)
            break;
    }
    for (int i = 0; i < 92; i++) {
        auto p = [](int j, float r) {
            return roll(r * cosine(tau * j / 92), .73f + r * sine(tau * j / 92), .019f);
        };
        mesh.face(p(i, .392f), p(i, .463f), p(i + 1, .463f), p(i + 1, .392f), Jade);
    }
    auto stroke = [](V2 a, V2 b) {
        V2 d = b - a, v = right(normal(d)) * .065f;
        for (int i = 0; i < 16; ++i) {
            auto p = [&](int j, float s) {
                auto p = a + d * (j / 16.f) + v * s;
                return roll(p.x, p.y, .017f);
            };
            mesh.face(p(i, -1), p(i, 1), p(i + 1, 1), p(i + 1, -1), Jade);
        }
    };
    stroke({-.247f, .712f}, {-.027f, .932f});
    stroke({-.118f, .931f}, {.245f, .523f});
}
void signature() {
    symbol({0, 0, -.121f}, 3.875f, .471f, Nickel, 1);
    symbol({0, 0, .113f}, 3.875f, .076f, Beam, 1, .012f);
    symbol({0, 0, .307f}, 3.875f, .33f, Glass, 1, .009f);
    symbol({0, 0, .471f}, 3.875f, .038f, Inlay, 1, .082f);
}

using Matrices = float[8][16];
static Matrices poses[7];
inline void store(int scene, int part, const Transform &t) {
    float *dst = poses[scene][part];
    int i = 0;
    const V axes[] = {t.x, t.y, t.z, t.p};
    for (V v : axes) {
        dst[i++] = v.x;
        dst[i++] = v.y;
        dst[i++] = v.z;
        dst[i++] = 0;
    }
    dst[15] = 1;
}
EXPOSE(build) int build(int scene) {
    mesh.reset();
    switch (scene) {
    case 0:
        cursor();
        break;
    case 1:
        campaigns();
        break;
    case 2:
        storefront();
        break;
    case 3:
        reply();
        break;
    case 4:
        follow();
        break;
    case 5:
        tracking();
        break;
    case 6:
        signature();
        break;
    default:
        return 0;
    }
    for (int j = 0; j < 8; j++)
        store(scene, j, {});
    return mesh.used;
}
EXPOSE(vertexCount) int vertexCount() {
    return mesh.count;
}
EXPOSE(vertices) const Vertex *vertices() {
    return mesh.vertices;
}
EXPOSE(indices) const unsigned short *indices() {
    return mesh.indices;
}

// Each chapter needs one draw call. GPU skinning reads the matrices calculated
// here. Press and release have independent envelopes so props can spring back.
EXPOSE(pose) const float *pose(int scene, float t, float press, float phase) {
    if (scene < 0 || scene > 6)
        return nullptr;
    auto emit = [&](int part, V p, V angles = O, float size = 1, V pivot = O) {
        store(scene, part, transform(p, angles, size, pivot));
    };
    float button = clamp(press * 1.72f);
    button = button * button * (3 - 2 * button);
    switch (scene) {
    case 0: {
        V tip = {-.988f, 1.716f, .16f};
        emit(0, {0, -.102f * press, -.124f * press}, {-.185f * press, .114f * press, .062f * press}, 1,
             tip);
        emit(1, {0, 0, 0}, O, max(.0001f, press), tip);
        break;
    }
    case 1: {
        for (int i = 1; i <= 2; i++) {
            float a = t * .53f + .5f * i;
            float f = a - int(a), k = sq(sine(f * pi));
            float r = 1.01f + f * (.38f + press * .14f);
            float tube = clamp(k * 6);
            emit(i, {0, 0, 1.12f + f * (.985f + press * .34f)}, O, max(.001f, r * tube));
        }
        float ring = clamp(phase * 1.37f - .21f);
        if (ring == 1)
            ring = 0; // Reset once the outgoing ring is invisible.
        emit(4, {0, 0, 1.14f + 1.43f * ring}, O,
             max(.001f, clamp(7.53f * sq(sine(ring * pi))) * (1.03f + .65f * ring)));
        emit(3, {0, 0, -.112f * press});
        emit(0, {0, .054f * press, -.23f * press}, {-.097f * press, 0, .023f * press});
        break;
    }
    case 2: {
        float f = .5f - .5f * cosine(t * .98f);
        emit(1, {-.287f, -.373f, .618f}, {0, -.108f - .585f * f * f - .86f * button, 0});
        emit(2, {-.865f, -.288f, .52f}, {0, button * pi, .094f * sine(t * 2.05f) + .138f * press});
        break;
    }
    case 3: {
        Transform front =
            transform({-.361f, -.316f + .086f * sine(t * 1.24f) + press * .303f, .366f + .17f * press},
                      {.057f, -.428f + .117f * cosine(t), .115f - .055f * sine(t + .8f)});
        store(scene, 1, front);
        emit(2, {.715f, .761f + .093f * cosine(t), -.534f},
             {-.085f, .483f - .16f * sine(t), -.153f - .056f * sine(t)});
        for (int i = 0; i < 3; ++i) {
            float f = sq(max(0, cosine(t * 3.41f - 1.23f * i)));
            store(scene, 3 + i,
                  front * transform({0, .10f * f, .09f * f}, O,
                                    max(.001f, (1 + .15f * f) * (1 - button)),
                                    {.575f * (i - 1), .024f, .416f}));
        }
        float check = clamp((press - .36f) * 1.92f);
        store(scene, 6,
              front *
                  transform(O, {0, 0, .34f * (1 - check)}, max(.0001f, check * 1.72f), {0, 0, .437f}));
        break;
    }
    case 4: {
        float burst = phase * tau;
        emit(1,
             {.134f + .164f * cosine(t) + .74f * sine(burst) * press,
              .11f * sine(t + .7f) + .16f * press, .1f},
             {.217f + .147f * cosine(t) + burst, .396f + .145f * sine(t), .457f + .073f * sine(t)},
             1.107f);
        emit(2, {-2.68f + .33f * sine(t), .68f + .19f * sine(t - .26f) + .41f * press, -1.275f + press},
             {.137f, .154f, .462f}, .332f);
        emit(3,
             {2.53f + .25f * cosine(t), -.911f + .117f * sine(t + 1.4f) - .18f * press,
              -1.91f + .74f * press},
             {.224f, .56f, .419f}, .243f);
        break;
    }
    case 5: {
        // Feed distance along the curved receipt. The vertex shader maps
        // displacement around the spool without regenerating the print.
        float feed = phase < .31f ? phase / .31f : (1 - phase) / .69f;
        feed = feed * feed * (3 - 2 * feed);
        emit(1, {0, 2.51f * feed, 0});
        break;
    }
    case 6: {
        for (int i = 0; i < 6; ++i) {
            float v = sq(sq(max(0, cosine(t * 1.63f - i * .426f))));
            V pivot = i < 3 ? V{-.114f * 9.688f, (1 - i) * .736f, 0} : V{.173f + (i - 3) * .736f, 0, 0};
            float turn = clamp((phase - .062f * i) / .69f);
            float flip = tau * turn * turn * (3 - 2 * turn);
            emit(i + 1, pivot * (press * .27f) + V{0, 0, .247f * v + .286f * press * sine(i * 1.36f)},
                 {.11f * v + (i < 3 ? flip : 0), .055f * v + (i < 3 ? 0 : flip), 0}, 1, pivot);
        }
        break;
    }
    }
    return poses[scene][0];
}
} // namespace em
