const { transpose } = require('./transpose')
const { eigen } = require('./eigen')
const { multiply } = require('./multiply')

function pseudoInverse(A) {
  if (!Array.isArray(A) || !Array.isArray(A[0])) return { inverse: false, matrix: null };

  const m = A.length;
  const n = A[0].length;

  const AT = transpose(A);
  const ATAres = multiply(AT, A);
  if (!ATAres.multiply) return { inverse: false, matrix: null };
  const ATA = ATAres.result;

  const eig = eigen(ATA);
  if (!eig.eigen) return { inverse: false, matrix: null };

  const values = eig.values;

  let eigenvalues = [];
  let V = [];

  for (let val in values) {
    const lambda = parseFloat(val);
    const vectors = values[val];
    for (let v of vectors) {
      eigenvalues.push(lambda);
      V.push(v.map(x => x[0]));
    }
  }

  const Vmat = transpose(V);

  const sigma = eigenvalues.map(v => Math.sqrt(Math.max(v, 0)));

  const Splus = Array(n).fill(0).map(() => Array(n).fill(0));
  for (let i = 0; i < sigma.length; i++) {
    if (sigma[i] > 1e-10) Splus[i][i] = 1 / sigma[i];
  }

  const AV = multiply(A, Vmat);
  if (!AV.multiply) return { inverse: false, matrix: null };

  const U = AV.result.map(row =>
    row.map((val, j) => sigma[j] > 1e-10 ? val / sigma[j] : 0)
  );

  const UT = transpose(U);

  const tempRes = multiply(Vmat, Splus);
  if (!tempRes.multiply) return { inverse: false, matrix: null };

  const pinvRes = multiply(tempRes.result, UT);
  if (!pinvRes.multiply) return { inverse: false, matrix: null };

  return { inverse: true, matrix: pinvRes.result };
}

module.exports = { pseudoInverse };