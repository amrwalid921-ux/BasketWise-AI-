// pathfinding.hpp : finding the shortest path on the store grid (moves: up, right, down, left).
//
//   BFS       uses a queue. Gives the path with the fewest steps but ignores cell costs.
//   Dijkstra  uses a priority queue (min heap). Gives the path with the lowest total cost.
//   A*        like Dijkstra but guided by the Manhattan distance to the goal, so it checks fewer cells.
//
// The cost of a path = sum of the costs of the cells we step into (the start cell is free).
// "explored" is the order in which cells were checked; the website shows it as the radar animation.
#pragma once
#include "store.hpp"
#include <string>
#include <vector>

namespace bw {

struct PathResult {
    std::vector<int> path;       // flat cell indices from start to goal (inclusive); empty if unreachable
    std::vector<int> explored;   // expansion order (flat indices)
    int steps = -1;              // number of moves, -1 if unreachable
    int cost = -1;               // sum of entered-cell costs, -1 if unreachable
    int expanded = 0;            // == explored.size()
    long long timeUs = 0;
    long long timeNs = 0;
};

// Min heap (priority queue) used by Dijkstra and A*. Items are compared by k1, then k2, then k3.
struct HeapItem { long long k1, k2, k3; int node; };

class MinHeap {
public:
    bool empty() const { return a_.empty(); }
    size_t size() const { return a_.size(); }
    void clear() { a_.clear(); }
    void push(const HeapItem& it);
    HeapItem pop();
private:
    std::vector<HeapItem> a_;
    static bool before(const HeapItem& x, const HeapItem& y) {
        if (x.k1 != y.k1) return x.k1 < y.k1;
        if (x.k2 != y.k2) return x.k2 < y.k2;
        return x.k3 < y.k3;
    }
};

PathResult bfsPath(const Store& s, int from, int to);
PathResult dijkstraPath(const Store& s, int from, int to);
PathResult astarPath(const Store& s, int from, int to);
// algo = "bfs" | "dijkstra" | "astar" (anything else behaves like "astar")
PathResult findPath(const Store& s, int from, int to, const std::string& algo);

// Single-source minimum cost to every cell (Dijkstra without a target). -1 = unreachable.
void dijkstraAll(const Store& s, int from, std::vector<int>& dist);

// Cost of walking an already computed cell path (sum of entered cells).
int pathCost(const Store& s, const std::vector<int>& path);

}  // namespace bw
