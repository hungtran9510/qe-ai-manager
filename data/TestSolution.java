import java.util.*;

public class TestSolution {
    private static final int MOD = 1_000_000_007;

    private static int brute(int[] B, int M) {
        int n = B.length;
        int max = 1;
        for (int i = 0; i < n; i++) max *= (M + 1);
        int count = 0;
        int total = (int) Math.pow(M, n);
        int[] A = new int[n];
        int combinations = 1;
        for (int i = 0; i < n; i++) combinations *= M;
        for (int mask = 0; mask < combinations; mask++) {
            int tmp = mask;
            for (int i = 0; i < n; i++) {
                A[i] = tmp % M + 1;
                tmp /= M;
            }
            if (check(B, A)) {
                count++;
            }
        }
        return count;
    }

    private static boolean check(int[] B, int[] A) {
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < A.length; i++) {
            int val = A[i];
            while (!stack.isEmpty() && stack.peekLast() >= val) {
                stack.pollLast();
            }
            int expected = stack.isEmpty() ? 0 : stack.peekLast();
            if (expected != B[i]) {
                return false;
            }
            stack.addLast(val);
        }
        return true;
    }

    public static void main(String[] args) {
        Random rnd = new Random(0);
        Solution sol = new Solution();
        for (int n = 1; n <= 7; n++) {
            for (int M = 1; M <= 5; M++) {
                int total = (int) Math.pow(M + 1, n);
                int[] B = new int[n];
                int cases = (int) Math.pow(M + 1, n);
                for (int iter = 0; iter < 1000; iter++) {
                    for (int i = 0; i < n; i++) {
                        B[i] = rnd.nextInt(M + 1);
                    }
                    int brute = brute(B, M);
                    if (brute == 0) continue;
                    int ans = sol.solution(B.clone(), M);
                    if (ans != brute % MOD) {
                        System.out.println("Mismatch");
                        System.out.println("B=" + Arrays.toString(B) + " M=" + M);
                        System.out.println("brute=" + brute + " ans=" + ans);
                        return;
                    }
                }
            }
        }
        System.out.println("Random tests passed");
    }
}
