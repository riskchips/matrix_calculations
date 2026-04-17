function multiply(...matrices) {
  if (matrices.length < 2) return { multiply: false, result: null };

  function multiply(A, B) {
    if (A[0].length !== B.length) return null;

    const res = Array(A.length).fill(0).map(() => Array(B[0].length).fill(0));

    for (let i = 0; i < A.length; i++) {
      for (let j = 0; j < B[0].length; j++) {
        for (let k = 0; k < B.length; k++) {
          res[i][j] += A[i][k] * B[k][j];
        }
      }
    }

    return res;
  }

  let result = matrices[0];

  for (let i = 1; i < matrices.length; i++) {
    result = multiply(result, matrices[i]);
    if (!result) return { multiply: false, result: null };
  }

  return { multiply: true, result };
}

module.exports = {multiply}