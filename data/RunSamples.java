import java.util.*;

public class RunSamples {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[] B1 = {0, 2, 2};
        System.out.println(sol.solution(B1, 4));
        int[] B2 = {0, 3, 5, 6};
        System.out.println(sol.solution(B2, 10));
        int[] B3 = {0, 0};
        System.out.println(sol.solution(B3, 100000));
    }
}
