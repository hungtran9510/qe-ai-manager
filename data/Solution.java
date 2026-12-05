import java.util.*;

public class Solution {
    private static final long MOD = 1_000_000_007L;

    private int n;
    private int[] B;
    private int M;
    private List<Integer>[] children;
    private long[] fixedValue;
    private long[] invFact;
    private int[] parent;

    public int solution(int[] B, int M) {
        this.n = B.length;
        this.B = B;
        this.M = M;

        buildTree();
        precomputeInvFactorials();

        long result = processRoots();
        return (int) (result % MOD);
    }

    private void buildTree() {
        parent = new int[n];
        Arrays.fill(parent, -1);
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            int val = B[i];
            // recreate Bob's monotonic stack on B itself to recover the
            // "previous smaller" index for each position (unique parents)
            while (!stack.isEmpty() && B[stack.peekLast()] >= val) {
                stack.pollLast();
            }
            parent[i] = stack.isEmpty() ? -1 : stack.peekLast();
            stack.addLast(i);
        }

        children = new ArrayList[n];
        for (int i = 0; i < n; i++) {
            children[i] = new ArrayList<>();
        }
        for (int i = 0; i < n; i++) {
            int p = parent[i];
            if (p >= 0) {
                children[p].add(i);
            }
        }

        fixedValue = new long[n];
        Arrays.fill(fixedValue, -1L);
        for (int i = 0; i < n; i++) {
            if (!children[i].isEmpty()) {
                long expected = B[children[i].get(0)];
                // every child must see the same value at its parent; Bob's
                // program guarantees this for valid inputs
                for (int child : children[i]) {
                    if (B[child] != expected) {
                        throw new IllegalStateException("Invalid B input: inconsistent parent values");
                    }
                }
                fixedValue[i] = expected;
            }
        }
    }

    private void precomputeInvFactorials() {
        int max = n + 5;
        long[] fact = new long[max];
        invFact = new long[max];
        fact[0] = 1L;
        for (int i = 1; i < max; i++) {
            fact[i] = fact[i - 1] * i % MOD;
        }
        invFact[max - 1] = modPow(fact[max - 1], MOD - 2);
        for (int i = max - 2; i >= 0; i--) {
            invFact[i] = invFact[i + 1] * (i + 1) % MOD;
        }
    }

    private long processRoots() {
        List<Integer> roots = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (isRoot(i)) {
                roots.add(i);
            }
        }
        roots.sort(Comparator.naturalOrder());
        return processChildrenList(roots, M, 0L);
    }

    private boolean isRoot(int node) {
        return parent[node] == -1;
    }

    private long processNode(int node, long cap, long parentValue) {
        long nodeValue = fixedValue[node];
        if (nodeValue <= parentValue || nodeValue > cap) {
            return 0L;
        }
        return processChildrenList(children[node], cap, nodeValue);
    }

    private long processChildrenList(List<Integer> kids, long cap, long parentValue) {
        long total = 1L;
        long currentMax = cap;
        int idx = 0;
        while (idx < kids.size()) {
            int child = kids.get(idx);
            if (children[child].isEmpty()) {
                int len = 0;
                while (idx + len < kids.size() && children[kids.get(idx + len)].isEmpty()) {
                    len++;
                }
                int nextIndex = idx + len;
                if (nextIndex < kids.size()) {
                    int nextChild = kids.get(nextIndex);
                    long nextValue = fixedValue[nextChild];
                    if (nextValue <= parentValue || nextValue > currentMax) {
                        return 0L;
                    }
                    // leaves before an internal child must end with value >= nextValue
                    // number of weakly non-increasing sequences = C(currentMax - nextValue + len, len)
                    long nComb = currentMax - nextValue + len;
                    long waysBlock = combLarge(nComb, len);
                    total = total * waysBlock % MOD;
                    currentMax = nextValue;
                    idx = nextIndex;
                } else {
                    if (currentMax <= parentValue) {
                        return 0L;
                    }
                    // final leaf block: choose any weakly non-increasing sequence in (parentValue, currentMax]
                    long nComb = currentMax - parentValue + len - 1;
                    long waysBlock = combLarge(nComb, len);
                    total = total * waysBlock % MOD;
                    idx += len;
                }
            } else {
                long childValue = fixedValue[child];
                if (childValue <= parentValue || childValue > currentMax) {
                    return 0L;
                }
                // recurse into fixed-value child (its subtree may contribute >1 ways)
                long childWays = processNode(child, cap, parentValue);
                total = total * childWays % MOD;
                currentMax = childValue;
                idx++;
            }
        }
        return total;
    }

    private long combLarge(long n, int k) {
        if (k < 0 || n < k) {
            return 0L;
        }
        long numerator = 1L;
        for (int i = 0; i < k; i++) {
            long term = ((n - i) % MOD + MOD) % MOD;
            numerator = numerator * term % MOD;
        }
        // multiply by precomputed inverse factorial to divide by k!
        return numerator * invFact[k] % MOD;
    }

    private long modPow(long base, long exp) {
        long res = 1L;
        long b = base % MOD;
        long e = exp;
        while (e > 0) {
            if ((e & 1L) != 0) {
                res = res * b % MOD;
            }
            b = b * b % MOD;
            e >>= 1;
        }
        return res;
    }
}
