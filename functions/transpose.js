
function transpose(M) {
    return M[0].map((_, i) => M.map(r => r[i]));
  }
module.exports = {transpose}