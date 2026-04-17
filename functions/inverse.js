function inverse(m) {
  const n = m.length;
  if (!Array.isArray(m) || !m.every(row => Array.isArray(row) && row.length === n)) {
    return { inverse: false, matrix: null };
  }

  let I = [];
  let C = [];

  for (let i = 0; i < n; i++) {
    I[i] = [];
    C[i] = [];
    for (let j = 0; j < n; j++) {
      if (i === j) I[i][j] = 1;
      else I[i][j] = 0;
      C[i][j] = m[i][j];
    }
  }

  for (let i = 0; i < n; i++) {
    let e = C[i][i];

    if (e === 0) {
      let found = false;
      for (let ii = i + 1; ii < n; ii++) {
        if (C[ii][i] !== 0) {
          for (let j = 0; j < n; j++) {
            let temp = C[i][j];
            C[i][j] = C[ii][j];
            C[ii][j] = temp;

            temp = I[i][j];
            I[i][j] = I[ii][j];
            I[ii][j] = temp;
          }
          found = true;
          break;
        }
      }
      if (!found) return { inverse: false, matrix: null };
      e = C[i][i];
    }

    for (let j = 0; j < n; j++) {
      C[i][j] = C[i][j] / e;
      I[i][j] = I[i][j] / e;
    }

    for (let ii = 0; ii < n; ii++) {
      if (ii === i) continue;
      let factor = C[ii][i];
      for (let j = 0; j < n; j++) {
        C[ii][j] -= factor * C[i][j];
        I[ii][j] -= factor * I[i][j];
      }
    }
  }

  return { inverse: true, matrix: I };
}

module.exports = {inverse}