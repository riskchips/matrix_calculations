const readline = require('readline');
const { eigen } = require('./functions/eigen');
const { inverse } = require('./functions/inverse');
const { multiply } = require('./functions/multiply');
const { pseudoInverse } = require('./functions/pseudo_inverse');
const { reducedRowEchelon } = require('./functions/reduced_row_echelon');
const { rowEchelon } = require('./functions/row_echelon');
const { transpose } = require('./functions/transpose');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

function printMatrix(matrix, title = '') {
  if (title) console.log(`\n${title}:`);
  matrix.forEach((row) => {
    console.log(row.map(x => typeof x === 'number' ? x.toFixed(4) : x).join('\t'));
  });
}

function getRank(matrix) {
  const rref = reducedRowEchelon(matrix);
  if (!rref.possible) return -1;
  
  let rank = 0;
  for (let row of rref.result) {
    if (row.some(val => Math.abs(val) > 1e-10)) {
      rank++;
    }
  }
  return rank;
}

function leastSquares(A, b) {
  // Solve Ax = b using least squares: x = (A^T A)^(-1) A^T b
  const AT = transpose(A);
  
  const ATAmult = multiply(AT, A);
  if (!ATAmult.multiply) return { success: false, solution: null };
  
  const ATA = ATAmult.result;
  const inv = inverse(ATA);
  if (!inv.inverse) return { success: false, solution: null };
  
  const ATAminus1 = inv.matrix;
  
  const ATbMult = multiply(AT, b);
  if (!ATbMult.multiply) return { success: false, solution: null };
  
  const ATb = ATbMult.result;
  
  const xMult = multiply(ATAminus1, ATb);
  if (!xMult.multiply) return { success: false, solution: null };
  
  return { success: true, solution: xMult.result };
}

function gaussJordanSolve(A, b) {
  // Combine A and b into augmented matrix
  const augmented = A.map((row, i) => [...row, b[i][0]]);
  
  const rref = reducedRowEchelon(augmented);
  if (!rref.possible) return { success: false, solution: null };
  
  const result = rref.result;
  const m = result.length;
  const n = result[0].length;
  
  // Extract solution
  const solution = Array(n - 1).fill(0).map(v => [v]);
  
  for (let i = 0; i < m && i < n - 1; i++) {
    // Find leading 1 in row i
    let leadCol = -1;
    for (let j = 0; j < n - 1; j++) {
      if (Math.abs(result[i][j] - 1) < 1e-10) {
        leadCol = j;
        break;
      }
    }
    
    if (leadCol !== -1) {
      solution[leadCol][0] = result[i][n - 1];
    }
  }
  
  return { success: true, solution };
}

function gaussEliminationSolve(A, b) {
  // Combine A and b into augmented matrix
  const augmented = A.map((row, i) => [...row, b[i][0]]);
  
  const ref = rowEchelon(augmented);
  if (!ref.possible) return { success: false, solution: null };
  
  const result = ref.result;
  const m = result.length;
  const n = result[0].length;
  
  // Back substitution
  const solution = Array(n - 1).fill(0).map(v => [v]);
  
  for (let i = Math.min(m - 1, n - 2); i >= 0; i--) {
    let val = result[i][n - 1];
    for (let j = i + 1; j < n - 1; j++) {
      val -= result[i][j] * solution[j][0];
    }
    
    if (Math.abs(result[i][i]) > 1e-10) {
      solution[i][0] = val / result[i][i];
    }
  }
  
  return { success: true, solution };
}

async function getMatrixInput() {
  console.log('\n=== Matrix Input ===');
  
  const rows = parseInt(await question('Enter number of rows: '));
  const cols = parseInt(await question('Enter number of columns: '));
  
  if (isNaN(rows) || isNaN(cols) || rows <= 0 || cols <= 0) {
    console.log('Invalid dimensions!');
    return null;
  }
  
  const matrix = [];
  console.log('\n📝 Enter matrix values (space-separated for each row):');
  console.log('💡 Example: For row values 2 3 4, type: 2 3 4');
  console.log('');
  
  for (let i = 0; i < rows; i++) {
    const input = await question(`Row ${i + 1}: `);
    const values = input.split(' ').map(x => parseFloat(x));
    
    if (values.length !== cols || values.some(isNaN)) {
      console.log(`❌ Invalid input! Expected ${cols} numbers.`);
      i--;
      continue;
    }
    
    matrix.push(values);
  }
  
  return matrix;
}

async function getVectorInput(size) {
  console.log(`\n📝 Enter ${size}-element vector (space-separated):`);
  console.log('💡 Example: For 3 elements, type: 2.5 3 -4.1');
  const input = await question('Vector b: ');
  const values = input.split(' ').map(x => parseFloat(x));
  
  if (values.length !== size || values.some(isNaN)) {
    console.log(`❌ Invalid input! Expected ${size} numbers.`);
    return null;
  }
  
  return values.map(v => [v]);
}

async function solveEquations(A) {
  console.log('\n=== Solve Ax = b ===');
  console.log('Enter b after A is entered.');
  if (A.length !== A[0].length) {
    console.log('Note: For non-square A, choose option 3 (least squares).');
  }

  const b = await getVectorInput(A.length);
  if (!b) return;

  console.log('\nMethods:');
  console.log('1) Gauss-Jordan (square A only)');
  console.log('2) Gauss Elimination (square A only)');
  console.log('3) Least Squares (all A)');
  const choice = await question('Choose method (1-3): ');

  let result;

  switch (choice) {
    case '1':
      if (A.length !== A[0].length) {
        console.log('Error: Gauss-Jordan requires square A.');
        return;
      }
      result = gaussJordanSolve(A, b);
      break;

    case '2':
      if (A.length !== A[0].length) {
        console.log('Error: Gauss elimination requires square A.');
        return;
      }
      result = gaussEliminationSolve(A, b);
      break;

    case '3':
      result = leastSquares(A, b);
      break;

    default:
      console.log('Invalid choice.');
      return;
  }

  if (!result.success) {
    console.log('No solution found.');
    return;
  }

  console.log('\nSolution:');
  result.solution.forEach((val, i) => {
    console.log(`x${i + 1} = ${val[0].toFixed(6)}`);
  });
  printMatrix(result.solution);
}

async function pseudoInverseSVD(A) {
  console.log('\n=== Pseudo-Inverse (A+) ===');
  console.log('Computes the pseudo-inverse of any matrix.');

  const result = pseudoInverse(A);
  if (result.inverse) {
    printMatrix(result.matrix, 'Pseudo-Inverse');
    console.log('\nDone. Use x = A+ × b for a best-fit solution.');
  } else {
    console.log('Cannot compute pseudo-inverse for this matrix.');
  }
}

async function computeInverse(A) {
  console.log('\n=== Matrix Inverse ===');
  if (A.length !== A[0].length) {
    console.log('Only square matrices can be inverted.');
    return;
  }

  const result = inverse(A);
  if (result.inverse) {
    printMatrix(result.matrix, 'Inverse');
    console.log('\nDone. Use x = A^-1 × b to solve Ax=b.');
  } else {
    console.log('Matrix is singular (non-invertible).');
  }
}

async function computeRank(A) {
  console.log('\n=== Matrix Rank ===');
  const rank = getRank(A);
  console.log(`Rank: ${rank}`);
  console.log(`Size: ${A.length}×${A[0].length}`);
}

async function computeEigenvalues(A) {
  console.log('\n=== Eigenvalues ===');
  if (A.length !== A[0].length) {
    console.log('Only square matrices have eigenvalues.');
    return;
  }

  const result = eigen(A);
  if (!result.eigen) {
    console.log('Could not compute eigenvalues.');
    return;
  }

  for (let eigenval in result.values) {
    console.log(`λ = ${eigenval}`);
    const vectors = result.values[eigenval];
    vectors.forEach((vec, idx) => {
      console.log(`  vector ${idx + 1}: [${vec.map(v => v[0].toFixed(4)).join(', ')}]`);
    });
  }
}

async function rowEchelonForm(A) {
  console.log('\n=== Row Echelon Form ===');
  const result = rowEchelon(A);
  if (result.possible) {
    printMatrix(result.result, 'Row Echelon Form');
  } else {
    console.log('Cannot compute row echelon form.');
  }
}

async function reducedRowEchelonForm(A) {
  console.log('\n=== Reduced Row Echelon Form ===');
  const result = reducedRowEchelon(A);
  if (result.possible) {
    printMatrix(result.result, 'RREF');
  } else {
    console.log('Cannot compute reduced row echelon form.');
  }
}

async function transposeMatrix(A) {
  console.log('\n=== Transpose ===');
  const result = transpose(A);
  printMatrix(result, 'Transpose');
}

async function main() {
  console.log('\nMATRIX CALCULATOR');
  console.log('Choose an option and follow the prompts.');

  let continueProgram = true;

  while (continueProgram) {
    console.log('\nOptions:');
    console.log('1) Input new matrix');
    console.log('2) Solve Ax = b');
    console.log('3) Pseudo-Inverse');
    console.log('4) Matrix Inverse');
    console.log('5) Matrix Rank');
    console.log('6) Eigenvalues');
    console.log('7) Row Echelon Form');
    console.log('8) Reduced Row Echelon Form');
    console.log('9) Transpose');
    console.log('0) Exit');

    const choice = await question('Select option (0-9): ');
    let matrix = null;

    switch (choice) {
      case '1':
        matrix = await getMatrixInput();
        if (matrix) printMatrix(matrix, 'Matrix');
        break;

      case '2':
        matrix = await getMatrixInput();
        if (matrix) {
          printMatrix(matrix, 'Matrix A');
          await solveEquations(matrix);
        }
        break;

      case '3':
        matrix = await getMatrixInput();
        if (matrix) {
          printMatrix(matrix, 'Matrix');
          await pseudoInverseSVD(matrix);
        }
        break;

      case '4':
        matrix = await getMatrixInput();
        if (matrix) {
          printMatrix(matrix, 'Matrix');
          await computeInverse(matrix);
        }
        break;

      case '5':
        matrix = await getMatrixInput();
        if (matrix) {
          printMatrix(matrix, 'Matrix');
          await computeRank(matrix);
        }
        break;

      case '6':
        matrix = await getMatrixInput();
        if (matrix) {
          printMatrix(matrix, 'Matrix');
          await computeEigenvalues(matrix);
        }
        break;

      case '7':
        matrix = await getMatrixInput();
        if (matrix) {
          printMatrix(matrix, 'Matrix');
          await rowEchelonForm(matrix);
        }
        break;

      case '8':
        matrix = await getMatrixInput();
        if (matrix) {
          printMatrix(matrix, 'Matrix');
          await reducedRowEchelonForm(matrix);
        }
        break;

      case '9':
        matrix = await getMatrixInput();
        if (matrix) {
          printMatrix(matrix, 'Matrix');
          await transposeMatrix(matrix);
        }
        break;

      case '0':
        continueProgram = false;
        break;

      default:
        console.log('Invalid option.');
    }
  }

  rl.close();
}

main().catch(console.error);
