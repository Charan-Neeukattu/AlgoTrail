import type { ProblemSignature } from '../types';

export const GRAPHS_CONTRACTS: Record<string, ProblemSignature> = {
  "graph-bfs": {
    "functionName": "bfsTraversal",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      },
      {
        "name": "start",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "graph-dfs": {
    "functionName": "dfsTraversal",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      },
      {
        "name": "start",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "topological-sort": {
    "functionName": "topologicalSort",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "dijkstra-shortest-path": {
    "functionName": "shortestPath",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      },
      {
        "name": "src",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "rotting-oranges": {
    "functionName": "rottingOranges",
    "params": [
      {
        "name": "grid",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "bipartite-graph-check": {
    "functionName": "bipartiteGraphCheck",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "graph-representation": {
    "functionName": "graphRepresentation",
    "params": [
      {
        "name": "grid",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "connected-components": {
    "functionName": "connectedComponents",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "number-of-islands": {
    "functionName": "numberOfIslands",
    "params": [
      {
        "name": "grid",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "flood-fill-grid": {
    "functionName": "floodFillGrid",
    "params": [
      {
        "name": "grid",
        "type": "int[][]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "cycle-undirected-bfs-dfs": {
    "functionName": "cycleUndirectedBfsDfs",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "distance-nearest-one": {
    "functionName": "distanceNearestOne",
    "params": [
      {
        "name": "grid",
        "type": "int[][]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "surrounded-regions": {
    "functionName": "surroundedRegions",
    "params": [
      {
        "name": "grid",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "cycle-directed-dfs": {
    "functionName": "cycleDirectedDfs",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "course-schedule-i-ii": {
    "functionName": "courseScheduleIIi",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "eventual-safe-states": {
    "functionName": "eventualSafeStates",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "alien-dictionary": {
    "functionName": "alienDictionary",
    "params": [
      {
        "name": "words",
        "type": "string[]"
      }
    ],
    "returnType": "string",
    "contractVersion": 2
  },
  "word-ladder-i": {
    "functionName": "wordLadderI",
    "params": [
      {
        "name": "words",
        "type": "string[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "shortest-path-unit-ug": {
    "functionName": "shortestPathUnitUg",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "shortest-path-dag": {
    "functionName": "shortestPathDag",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "shortest-path-binary-maze": {
    "functionName": "shortestPathBinaryMaze",
    "params": [
      {
        "name": "grid",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "path-with-minimum-effort": {
    "functionName": "pathWithMinimumEffort",
    "params": [
      {
        "name": "grid",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "cheapest-flights-k-stops": {
    "functionName": "cheapestFlightsKStops",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "network-delay-time": {
    "functionName": "networkDelayTime",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "bellman-ford": {
    "functionName": "bellmanFord",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "floyd-warshall": {
    "functionName": "floydWarshall",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "prims-mst": {
    "functionName": "primsMst",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "kruskals-mst": {
    "functionName": "kruskalsMst",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "accounts-merge-dsu": {
    "functionName": "accountsMergeDsu",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "kosaraju-scc": {
    "functionName": "kosarajuScc",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "tarjan-bridges": {
    "functionName": "tarjanBridges",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "articulation-points": {
    "functionName": "articulationPoints",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "swim-in-rising-water": {
    "functionName": "swimInRisingWater",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "making-a-large-island": {
    "functionName": "makingALargeIsland",
    "params": [
      {
        "name": "grid",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "most-stones-removed": {
    "functionName": "mostStonesRemoved",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "edges",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "word-ladder-ii": {
    "functionName": "wordLadderIi",
    "params": [
      {
        "name": "words",
        "type": "string[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  }
};
