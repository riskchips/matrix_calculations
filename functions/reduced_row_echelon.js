function reducedRowEchelon(matrix) {
  if (!Array.isArray(matrix) || !Array.isArray(matrix[0])) {
    return { possible: false, result: null };
  }

  let A = matrix.map(row => row.slice());
  let rows = A.length;
  let cols = A[0].length;

  let lead = 0;

  for (let r = 0; r < rows; r++) {
    if (lead >= cols) break;

    let i = r;
    while (A[i][lead] === 0) {
      i++;
      if (i === rows) {
        i = r;
        lead++;
        if (lead === cols) break;
      }
    }

    if (lead === cols) break;

    [A[i], A[r]] = [A[r], A[i]];

    let lv = A[r][lead];
    if (lv !== 0) {
      for (let j = 0; j < cols; j++) {
        A[r][j] /= lv;
      }
    }

    for (let i2 = 0; i2 < rows; i2++) {
      if (i2 !== r) {
        let lv2 = A[i2][lead];
        for (let j = 0; j < cols; j++) {
          A[i2][j] -= lv2 * A[r][j];
        }
      }
    }

    lead++;
  }

  return { possible: true, result: A };
}


module.exports = {reducedRowEchelon}