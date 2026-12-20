export type SupportedLanguageId =
  | 'c'
  | 'cpp'
  | 'python'
  | 'java'
  | 'javascript'
  | 'typescript'
  | 'go'
  | 'rust'
  | 'csharp';

export interface LanguageSpec {
  id: SupportedLanguageId;
  name: string;
  providerLanguageId: number;
  runtimeVersion: string;
  monacoLanguage: string;
  executionAvailable: boolean;
  referenceSolutionAvailable: boolean;
  customTracingAvailable: boolean;
  buildStarterTemplate: (title: string) => string;
}

export const SUPPORTED_LANGUAGE_IDS: SupportedLanguageId[] = [
  'cpp',
  'python',
  'java',
  'c',
  'javascript',
  'typescript',
  'go',
  'rust',
  'csharp',
];

export const LANGUAGE_REGISTRY: Record<SupportedLanguageId, LanguageSpec> = {
  cpp: {
    id: 'cpp',
    name: 'C++',
    providerLanguageId: 105, // C++ (GCC 14.1.0) on Judge0 CE
    runtimeVersion: 'GCC 14.1.0',
    monacoLanguage: 'cpp',
    executionAvailable: true,
    referenceSolutionAvailable: true,
    customTracingAvailable: false,
    buildStarterTemplate: (title) =>
      `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\n// ${title}\nint solve(const vector<int>& nums) {\n    // Write your solution logic here\n    return nums.empty() ? 0 : nums[0];\n}\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    vector<int> tokens;\n    int x;\n    while (cin >> x) tokens.push_back(x);\n    cout << solve(tokens);\n    return 0;\n}\n`,
  },
  python: {
    id: 'python',
    name: 'Python',
    providerLanguageId: 100, // Python (3.12.5) on Judge0 CE
    runtimeVersion: 'Python 3.12.5',
    monacoLanguage: 'python',
    executionAvailable: true,
    referenceSolutionAvailable: true,
    customTracingAvailable: true,
    buildStarterTemplate: (title) =>
      `import sys\n\n# ${title}\ndef solve(tokens: list[str]) -> str:\n    # Write your solution logic here\n    return tokens[0] if tokens else ""\n\nif __name__ == "__main__":\n    data = sys.stdin.read().strip().split()\n    print(solve(data))\n`,
  },
  java: {
    id: 'java',
    name: 'Java',
    providerLanguageId: 91, // Java (JDK 17.0.6) on Judge0 CE
    runtimeVersion: 'JDK 17.0.6',
    monacoLanguage: 'java',
    executionAvailable: true,
    referenceSolutionAvailable: false,
    customTracingAvailable: false,
    buildStarterTemplate: (title) =>
      `import java.util.*;\n\n// ${title}\npublic class Main {\n    static String solve(List<String> tokens) {\n        // Write your solution logic here\n        return tokens.isEmpty() ? "" : tokens.get(0);\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        List<String> tokens = new ArrayList<>();\n        while (sc.hasNext()) tokens.add(sc.next());\n        System.out.print(solve(tokens));\n    }\n}\n`,
  },
  c: {
    id: 'c',
    name: 'C',
    providerLanguageId: 103, // C (GCC 14.1.0) on Judge0 CE
    runtimeVersion: 'GCC 14.1.0',
    monacoLanguage: 'c',
    executionAvailable: true,
    referenceSolutionAvailable: false,
    customTracingAvailable: false,
    buildStarterTemplate: (title) =>
      `#include <stdio.h>\n\n// ${title}\nint solve(const int* arr, int n) {\n    // Write your solution logic here\n    return n > 0 ? arr[0] : 0;\n}\n\nint main(void) {\n    int arr[1024], n = 0;\n    while (n < 1024 && scanf("%d", &arr[n]) == 1) n++;\n    printf("%d", solve(arr, n));\n    return 0;\n}\n`,
  },
  javascript: {
    id: 'javascript',
    name: 'JavaScript',
    providerLanguageId: 102, // JavaScript (Node.js 22.08.0) on Judge0 CE
    runtimeVersion: 'Node.js 22.08.0',
    monacoLanguage: 'javascript',
    executionAvailable: true,
    referenceSolutionAvailable: false,
    customTracingAvailable: false,
    buildStarterTemplate: (title) =>
      `// ${title}\nconst fs = require('fs');\n\nfunction solve(tokens) {\n  // Write your solution logic here\n  return tokens.length > 0 ? tokens[0] : '';\n}\n\nconst input = fs.readFileSync(0, 'utf8').trim();\nconst tokens = input ? input.split(/\\s+/) : [];\nprocess.stdout.write(String(solve(tokens)));\n`,
  },
  typescript: {
    id: 'typescript',
    name: 'TypeScript',
    providerLanguageId: 101, // TypeScript (5.6.2) on Judge0 CE
    runtimeVersion: 'TypeScript 5.6.2',
    monacoLanguage: 'typescript',
    executionAvailable: false,
    referenceSolutionAvailable: false,
    customTracingAvailable: false,
    buildStarterTemplate: (title) =>
      `// ${title}\ndeclare function require(name: string): { readFileSync(fd: number, enc: string): string };\nconst fs = require('fs');\n\nfunction solve(tokens: string[]): string {\n  // Write your solution logic here\n  return tokens.length > 0 ? tokens[0]! : '';\n}\n\nconst input = fs.readFileSync(0, 'utf8').trim();\nconst tokens = input ? input.split(/\\s+/) : [];\nconsole.log(solve(tokens));\n`,
  },
  go: {
    id: 'go',
    name: 'Go',
    providerLanguageId: 107, // Go (1.23.5) on Judge0 CE
    runtimeVersion: 'Go 1.23.5',
    monacoLanguage: 'go',
    executionAvailable: false,
    referenceSolutionAvailable: false,
    customTracingAvailable: false,
    buildStarterTemplate: (title) =>
      `package main\n\nimport (\n\t"bufio"\n\t"fmt"\n\t"os"\n)\n\n// ${title}\nfunc solve(tokens []string) string {\n\t// Write your solution logic here\n\tif len(tokens) == 0 {\n\t\treturn ""\n\t}\n\treturn tokens[0]\n}\n\nfunc main() {\n\tscanner := bufio.NewScanner(os.Stdin)\n\tscanner.Split(bufio.ScanWords)\n\tvar tokens []string\n\tfor scanner.Scan() {\n\t\ttokens = append(tokens, scanner.Text())\n\t}\n\tfmt.Print(solve(tokens))\n}\n`,
  },
  rust: {
    id: 'rust',
    name: 'Rust',
    providerLanguageId: 108, // Rust (1.85.0) on Judge0 CE
    runtimeVersion: 'Rust 1.85.0',
    monacoLanguage: 'rust',
    executionAvailable: false,
    referenceSolutionAvailable: false,
    customTracingAvailable: false,
    buildStarterTemplate: (title) =>
      `use std::io::{self, Read};\n\n// ${title}\nfn solve(tokens: &[&str]) -> String {\n    // Write your solution logic here\n    tokens.first().copied().unwrap_or("").to_string()\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let tokens: Vec<&str> = input.split_whitespace().collect();\n    print!("{}", solve(&tokens));\n}\n`,
  },
  csharp: {
    id: 'csharp',
    name: 'C#',
    providerLanguageId: 51, // C# (Mono 6.6.0.161) on Judge0 CE
    runtimeVersion: 'Mono 6.6.0.161',
    monacoLanguage: 'csharp',
    executionAvailable: false,
    referenceSolutionAvailable: false,
    customTracingAvailable: false,
    buildStarterTemplate: (title) =>
      `using System;\n\n// ${title}\npublic class Program {\n    static string Solve(string[] tokens) {\n        // Write your solution logic here\n        return tokens.Length > 0 ? tokens[0] : "";\n    }\n\n    public static void Main() {\n        string input = Console.In.ReadToEnd().Trim();\n        string[] tokens = string.IsNullOrEmpty(input)\n            ? Array.Empty<string>()\n            : input.Split((char[])null, StringSplitOptions.RemoveEmptyEntries);\n        Console.Write(Solve(tokens));\n    }\n}\n`,
  },
};

export const LANGUAGE_LIST: LanguageSpec[] = SUPPORTED_LANGUAGE_IDS.map((id) => LANGUAGE_REGISTRY[id]);

export function getLanguageSpec(id: string): LanguageSpec | undefined {
  return LANGUAGE_REGISTRY[id as SupportedLanguageId];
}
