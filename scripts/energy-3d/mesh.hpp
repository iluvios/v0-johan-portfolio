// Energy Media / realtime geometry. Millimetre-like local units, Y up, +Z faces the viewer.
// No STL or browser-side allocator. One scratch mesh is reused for all seven props.
#pragma once

#ifdef __wasm__
#define EXPOSE(name) extern "C" __attribute__((export_name(#name)))
extern "C" {
__attribute__((import_module("math"), import_name("sin"))) float sine(float);
__attribute__((import_module("math"), import_name("cos"))) float cosine(float);
}
#else
#include <cmath>
#define EXPOSE(name) extern "C"
inline float sine(float v) {
    return std::sin(v);
}
inline float cosine(float v) {
    return std::cos(v);
}
#endif

namespace em {
using u32 = unsigned int;
constexpr float pi = 3.14159265359f, tau = 2 * pi;
inline float sq(float x) {
    return x * x;
}
inline float min(float a, float b) {
    return a < b ? a : b;
}
inline float max(float a, float b) {
    return a > b ? a : b;
}
inline float clamp(float a, float low = 0, float high = 1) {
    return max(low, min(a, high));
}
inline float root(float a) {
    return __builtin_sqrtf(a);
}
struct V2 {
    float x, y;
    V2 operator+(V2 b) const { return {x + b.x, y + b.y}; }
    V2 operator-(V2 b) const { return {x - b.x, y - b.y}; }
    V2 operator*(float f) const { return {x * f, y * f}; }
};
inline float dot(V2 a, V2 b) {
    return a.x * b.x + a.y * b.y;
}
inline float cross(V2 a, V2 b) {
    return a.x * b.y - a.y * b.x;
}
inline float length(V2 a) {
    return root(dot(a, a));
}
inline V2 normal(V2 a) {
    return a * (1 / max(.000001f, length(a)));
}
inline V2 right(V2 v) {
    return {v.y, -v.x};
}

struct V {
    float x, y, z;
    V operator+(V b) const { return {x + b.x, y + b.y, z + b.z}; }
    V operator-(V b) const { return {x - b.x, y - b.y, z - b.z}; }
    V operator*(float f) const { return {x * f, y * f, z * f}; }
};
inline float dot(V a, V b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}
inline V cross(V a, V b) {
    return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
}
inline V normal(V a) {
    return a * (1 / max(.000001f, root(dot(a, a))));
}
inline V lerp(V a, V b, float t) {
    return a + (b - a) * t;
}
constexpr V O = {0, 0, 0};

// Affine transform with orthogonal axes, uniform scale and an optional pivot.
struct Transform {
    V x = {1, 0, 0}, y = {0, 1, 0}, z = {0, 0, 1}, p = O;
    V vector(V a) const { return x * a.x + y * a.y + z * a.z; }
    V point(V a) const { return p + vector(a); }
    Transform operator*(const Transform &b) const {
        return {vector(b.x), vector(b.y), vector(b.z), point(b.p)};
    }
};
inline Transform transform(V position = O, V angles = O, float scale = 1, V pivot = O) {
    const float u = cosine(angles.x), v = sine(angles.x), s = sine(angles.y), c = cosine(angles.y),
                a = sine(angles.z), b = cosine(angles.z);
    Transform out = {{c * b, c * a, -s},
                     {b * s * v - a * u, a * s * v + b * u, c * v},
                     {b * s * u + a * v, a * s * u - b * v, c * u},
                     position};
    out.x = out.x * scale;
    out.y = out.y * scale;
    out.z = out.z * scale;
    out.p = position + pivot - out.vector(pivot);
    return out;
}

enum Surface {
    Enamel,
    Nickel,
    Glass,
    Inlay,
    Beam,
    Pearl,
    Rubber,
    Ink,
    Warm,
    Paper,
    Jade,
    Mirror,
    Window,
    Echo
};
struct Vertex {
    V p, n;
    float finish, part;
};
static_assert(sizeof(Vertex) == 32);
constexpr int capacity = 63000, maxIndices = 330000;
struct Mesh {
    Vertex vertices[capacity];
    unsigned short indices[maxIndices];
    int count, used, part;
    Transform basis;
    void reset() {
        count = used = part = 0;
        basis = Transform{};
    }
    int vertex(V p, V n, Surface face) {
        if (count >= capacity)
            __builtin_trap();
        int i = count++;
        vertices[i] = {basis.point(p), normal(basis.vector(n)), float(face), float(part)};
        return i;
    }
    void tri(int a, int b, int c) {
        if (used + 3 > maxIndices)
            __builtin_trap();
        indices[used++] = a;
        indices[used++] = b;
        indices[used++] = c;
    }
    void quad(int a, int b, int c, int d) {
        tri(a, b, c);
        tri(a, c, d);
    }
    void bridge(int first, int second, int n) {
        for (int i = 0; i < n; ++i) {
            int k = (i + 1) % n;
            quad(first + i, first + k, second + k, second + i);
        }
    }
    void triangle(V a, V b, V c, Surface m) {
        const V n = normal(cross(b - a, c - a));
        int idx = vertex(a, n, m);
        vertex(b, n, m);
        vertex(c, n, m);
        tri(idx, idx + 1, idx + 2);
    }
    void face(V a, V b, V c, V d, Surface m) {
        const V n = normal(cross(b - a, c - a));
        int i = vertex(a, n, m);
        vertex(b, n, m);
        vertex(c, n, m);
        vertex(d, n, m);
        quad(i, i + 1, i + 2, i + 3);
    }
};
inline Mesh mesh;
struct Scope {
    Transform before = mesh.basis;
    int oldPart = mesh.part;
    Scope(Transform t = {}, int id = -1) {
        mesh.basis = before * t;
        if (id >= 0)
            mesh.part = id;
    }
    ~Scope() {
        mesh.basis = before;
        mesh.part = oldPart;
    }
};

constexpr int outlineCapacity = 136;
struct Path {
    V2 pts[outlineCapacity];
    int n = 0;
    void add(V2 p) {
        if (n >= outlineCapacity)
            __builtin_trap();
        pts[n++] = p;
    }
    void rounded(V2 p, V2 prev, V2 next, float cut, int steps = 6) {
        cut = min(cut, min(length(prev - p), length(next - p)) * .403f);
        V2 v = normal(prev - p), w = normal(next - p), axis = normal(v + w);
        V2 a = p + v * cut, b = p + w * cut, center = p + axis * (cut / max(.01f, dot(v, axis)));
        float r = length(a - center);
        for (int i = 0; i <= steps; ++i) {
            float f = float(i) / steps;
            add(center + normal((a - center) * (1 - f) + (b - center) * f) * r);
        }
    }
    void orient() {
        float area = 0;
        for (int i = 0; i < n; ++i)
            area += cross(pts[i], pts[(i + 1) % n]);
        if (area < 0)
            for (int i = 0; i < n / 2; ++i) {
                V2 t = pts[i];
                pts[i] = pts[n - 1 - i];
                pts[n - 1 - i] = t;
            }
    }
};
template <int N> Path polygon(const V2 (&corners)[N], float cut = 0, int steps = 5) {
    Path path;
    for (int i = 0; i < N; ++i) {
        if (cut > 0)
            path.rounded(corners[i], corners[(i + N - 1) % N], corners[(i + 1) % N], cut, steps);
        else
            path.add(corners[i]);
    }
    path.orient();
    return path;
}

// Ear clipping the inset caps avoids the radial seams of triangle fans on concave profiles.
inline void cap(const V2 *p, int n, int first, int last) {
    int order[outlineCapacity];
    for (int i = 0; i < n; ++i)
        order[i] = i;
    int head = 0, guard = 0;
    while (n > 2) {
        if (++guard > outlineCapacity * outlineCapacity)
            __builtin_trap();
        int i = head % n, j = (i + 1) % n, k = (i + 2) % n;
        int a = order[i], b = order[j], c = order[k];
        V2 ab = p[b] - p[a], bc = p[c] - p[b], ca = p[a] - p[c];
        bool ear = cross(ab, bc) > 0 || n == 3;
        for (int m = 0; m < n && ear; ++m) {
            int t = order[m];
            if (t == a || t == b || t == c)
                continue;
            if (cross(ab, p[t] - p[a]) >= 0 && cross(bc, p[t] - p[b]) >= 0 &&
                cross(ca, p[t] - p[c]) >= 0)
                ear = false;
        }
        if (!ear) {
            ++head;
            continue;
        }
        mesh.tri(last + a, last + b, last + c);
        mesh.tri(first + c, first + b, first + a);
        for (int m = j; m < n - 1; ++m)
            order[m] = order[m + 1];
        --n;
        head = i == 0 ? 0 : i - 1;
    }
}
inline void extrude(const Path &outline, float depth, float bevel, Surface m, int facets = 4) {
    const auto *p = outline.pts;
    int n = outline.n;
    V2 inset[outlineCapacity], units[outlineCapacity], inner[outlineCapacity];
    bevel = min(depth * .49f, bevel);
    for (int i = 0; i < n; ++i) {
        V2 a = right(normal(p[i] - p[(i + n - 1) % n])), b = right(normal(p[(i + 1) % n] - p[i]));
        units[i] = normal(a + b);
        inset[i] = units[i] * (bevel / max(.34f, dot(a, units[i])));
        inner[i] = p[i] - inset[i];
    }
    int first = mesh.count;
    for (int j = 0; j <= 2 * facets + 1; ++j) {
        int side = j <= facets ? -1 : 1;
        float t = (side < 0 ? facets - j : j - facets - 1) * (pi * .5f / facets);
        float k = cosine(t), l = sine(t);
        int row = mesh.count;
        for (int i = 0; i < n; ++i) {
            V2 q = p[i] - inset[i] * (1 - k);
            mesh.vertex({q.x, q.y, side * (depth * .5f - bevel + bevel * l)},
                        {units[i].x * k, units[i].y * k, side * l}, m);
        }
        if (j)
            mesh.bridge(row - n, row, n);
    }
    cap(inner, n, first, mesh.count - n);
}

inline void block(V pos, float w, float h, float depth, float radius, float bevel, Surface m,
                  float shear = 0, int part = -1) {
    Scope move(transform(pos), part);
    Path path;
    radius = min(radius, .423f * min(w, h));
    for (int j = 0; j < 4; ++j) {
        V2 corner = {(j == 0 || j == 3 ? 1.f : -1.f) * (w * .5f - radius),
                     (j < 2 ? 1.f : -1.f) * (h * .5f - radius)};
        const int steps = radius > .085f ? 10 : 5;
        for (int k = 0; k <= steps; ++k) {
            float a = (j + float(k) / steps) * pi * .5f;
            V2 p = corner + V2{cosine(a), sine(a)} * radius;
            path.add({p.x + shear * p.y, p.y});
        }
    }
    extrude(path, depth, min(bevel, radius * .81f), m, radius > .09f ? 5 : 3);
}

// Surface of revolution about +Z. Profile entries are (radius, axial distance).
inline void lathe(const V2 *profile, int rows, int segments, Surface m, bool closed = false) {
    const int start = mesh.count;
    for (int j = 0; j < rows; ++j) {
        int row = mesh.count;
        int lo = closed ? (j + rows - 1) % rows : (j ? j - 1 : j),
            hi = closed ? (j + 1) % rows : (j + 1 < rows ? j + 1 : j);
        V2 n = normal(right(normal(profile[j] - profile[lo]) + normal(profile[hi] - profile[j])));
        for (int i = 0; i < segments; ++i) {
            float t = tau * i / segments, a = cosine(t), b = sine(t);
            mesh.vertex({profile[j].x * a, profile[j].x * b, profile[j].y}, {n.x * a, n.x * b, n.y}, m);
        }
        if (j)
            mesh.bridge(row - segments, row, segments);
    }
    if (closed)
        mesh.bridge(mesh.count - segments, start, segments);
}
inline void torus(V pos, float r, float tube, Surface mat, int segments = 72, int steps = 9) {
    Scope at(transform(pos));
    V2 p[20];
    if (steps > 20)
        __builtin_trap();
    for (int i = 0; i < steps; ++i) {
        float a = tau * i / steps;
        p[i] = {r + cosine(a) * tube, sine(a) * tube};
    }
    lathe(p, steps, segments, mat, true);
}
inline void ball(V pos, float r, Surface mat, int part = -1, int segments = 24) {
    Scope at(transform(pos), part);
    V2 p[21];
    for (int i = 0; i <= 16; ++i) {
        float a = pi * (float(i) / 16 - .5f);
        p[i] = {max(.00001f, r * cosine(a)), r * sine(a)};
    }
    lathe(p, 17, segments, mat);
}
inline void line(V a, V b, float r, Surface mat, int segments = 10) {
    V z = normal(b - a), x = normal(cross(z, z.y > .91f || z.y < -.91f ? V{1, 0, 0} : V{0, 1, 0})),
      y = cross(z, x);
    Scope at({x, y, z, a});
    V2 p[] = {{r, 0}, {r, root(dot(b - a, b - a))}};
    lathe(p, 2, segments, mat);
}
} // namespace em
