function eigen(A) {
  if (!Array.isArray(A) || !Array.isArray(A[0]) || A.length !== A[0].length) {
    return { eigen: false, values: null };
  }

  const n = A.length;

  function identity(n) {
    return Array(n).fill(0).map((_, i) =>
      Array(n).fill(0).map((_, j) => (i === j ? 1 : 0))
    );
  }

  function clone(M) {
    return M.map(r => r.slice());
  }

  function jacobi(A, tol = 1e-10, maxIter = 100) {
    let D = clone(A);
    let V = identity(n);

    for (let iter = 0; iter < maxIter; iter++) {
      let p = 0, q = 1, max = Math.abs(D[0][1]);

      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (Math.abs(D[i][j]) > max) {
            max = Math.abs(D[i][j]);
            p = i;
            q = j;
          }
        }
      }

      if (max < tol) break;

      const theta = 0.5 * Math.atan2(2 * D[p][q], D[q][q] - D[p][p]);
      const c = Math.cos(theta);
      const s = Math.sin(theta);

      for (let i = 0; i < n; i++) {
        const dpi = D[p][i];
        const dqi = D[q][i];
        D[p][i] = c * dpi - s * dqi;
        D[q][i] = s * dpi + c * dqi;
      }

      for (let i = 0; i < n; i++) {
        const dip = D[i][p];
        const diq = D[i][q];
        D[i][p] = c * dip - s * diq;
        D[i][q] = s * dip + c * diq;
      }

      for (let i = 0; i < n; i++) {
        const vip = V[i][p];
        const viq = V[i][q];
        V[i][p] = c * vip - s * viq;
        V[i][q] = s * vip + c * viq;
      }
    }

    const eigenvalues = D.map((r, i) => r[i]);
    return { eigenvalues, eigenvectors: V };
  }

  const { eigenvalues, eigenvectors } = jacobi(A);

  const result = {};

  for (let i = 0; i < eigenvalues.length; i++) {
    const val = Number(eigenvalues[i].toFixed(6));
    const vec = eigenvectors.map(row => [row[i]]);
    if (!result[val]) result[val] = [];
    result[val].push(vec);
  }

  return { eigen: true, values: result };
}

module.exports = {eigen}