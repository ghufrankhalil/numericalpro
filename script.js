//  NAVIGATION
function showMethod(methodId) {
    const sections = document.querySelectorAll('.method-section');
    sections.forEach(s => s.style.display = 'none');

    const activeSection = document.getElementById(methodId);
    if (activeSection) {
        activeSection.style.display = 'block';

        // Auto-generate matrices
        if (methodId === 'gauss') generateMatrix('gauss');
        if (methodId === 'gauss-jordan') generateMatrix('gj');
        if (methodId === 'lu') generateMatrix('lu');
        if (methodId === 'cramer') generateMatrix('cr');
    }
}

//  FUNCTION EVALUATION
function evaluateFunction(expr, x) {
    try {
        return math.evaluate(expr, { x: x });
    } catch {
        return NaN;
    }
}

//  MATRIX GENERATOR
function generateMatrix(prefix) {
    const size = parseInt(document.getElementById(`${prefix}-size`).value);
    const container = document.getElementById(`${prefix}-input-area`);

    container.innerHTML = '';
    const cols = (prefix === 'lu') ? size : size + 1;
    container.style.gridTemplateColumns = `repeat(${cols}, 70px)`;

    for (let i = 0; i < size; i++) {
        for (let j = 0; j < cols; j++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.className = 'matrix-input';
            input.id = `${prefix}-r${i}c${j}`;
            input.value = 0;
            container.appendChild(input);
        }
    }
}

// ================= ROOT METHODS =================

// Bisection
function calcBisection() {
    const expr = document.getElementById('bis-func').value;
    let a = parseFloat(document.getElementById('bis-a').value);
    let b = parseFloat(document.getElementById('bis-b').value);

    let fa = evaluateFunction(expr, a);
    let fb = evaluateFunction(expr, b);

    if (isNaN(fa) || isNaN(fb) || fa * fb >= 0) {
        document.getElementById('bis-result').innerText = "Invalid input or no root in range";
        return;
    }

    let xr;
    for (let i = 0; i < 100; i++) {
        xr = (a + b) / 2;
        let fxr = evaluateFunction(expr, xr);

        if (Math.abs(fxr) < 0.0001) break;

        if (fa * fxr < 0) b = xr;
        else a = xr;
    }

    document.getElementById('bis-result').innerText = `Root ≈ ${xr.toFixed(6)}`;
}

//  False Position
function calcFalsePosition() {
    const expr = document.getElementById('fp-func').value;
    let a = parseFloat(document.getElementById('fp-a').value);
    let b = parseFloat(document.getElementById('fp-b').value);

    let xr;

    for (let i = 0; i < 100; i++) {
        let fa = evaluateFunction(expr, a);
        let fb = evaluateFunction(expr, b);

        xr = b - (fb * (a - b)) / (fa - fb);
        let fxr = evaluateFunction(expr, xr);

        if (Math.abs(fxr) < 0.0001) break;

        if (fa * fxr < 0) b = xr;
        else a = xr;
    }

    document.getElementById('fp-result').innerText = `Root ≈ ${xr.toFixed(6)}`;
}

//  Fixed Point
function calcFixedPoint() {
    const expr = document.getElementById('fx-func').value;
    let x0 = parseFloat(document.getElementById('fx-x0').value);

    let x1;

    for (let i = 0; i < 100; i++) {
        x1 = evaluateFunction(expr, x0);

        if (Math.abs(x1 - x0) < 0.0001) break;
        x0 = x1;
    }

    document.getElementById('fx-result').innerText = `Root ≈ ${x1.toFixed(6)}`;
}

//  Newton
function calcNewton() {
    const expr = document.getElementById('nm-func').value;
    let x0 = parseFloat(document.getElementById('nm-x0').value);

    for (let i = 0; i < 100; i++) {
        let fx = evaluateFunction(expr, x0);
        let h = 0.00001;
        let dfx = (evaluateFunction(expr, x0 + h) - fx) / h;

        if (dfx === 0) {
            document.getElementById('nm-result').innerText = "Derivative = 0, can't continue";
            return;
        }

        let x1 = x0 - fx / dfx;

        if (Math.abs(x1 - x0) < 0.0001) {
            x0 = x1;
            break;
        }

        x0 = x1;
    }

    document.getElementById('nm-result').innerText = `Root ≈ ${x0.toFixed(6)}`;
}

// ================= LINEAR METHODS =================

//  Gauss Elimination
function calcGauss() {
    const n = parseInt(document.getElementById('gauss-size').value);
    let a = [];

    for (let i = 0; i < n; i++) {
        a[i] = [];
        for (let j = 0; j <= n; j++) {
            let val = parseFloat(document.getElementById(`gauss-r${i}c${j}`).value);

            if (isNaN(val)) {
                document.getElementById('gauss-result').innerText = "Fill all values";
                return;
            }

            a[i][j] = val;
        }
    }

    // Forward elimination
    for (let i = 0; i < n; i++) {

        // Pivot fix
        if (a[i][i] === 0) {
            let swap = i + 1;
            while (swap < n && a[swap][i] === 0) swap++;

            if (swap === n) {
                document.getElementById('gauss-result').innerText = "No unique solution";
                return;
            }

            [a[i], a[swap]] = [a[swap], a[i]];
        }

        for (let k = i + 1; k < n; k++) {
            let factor = a[k][i] / a[i][i];

            for (let j = i; j <= n; j++) {
                a[k][j] -= factor * a[i][j];
            }
        }
    }

    // Back substitution
    let x = new Array(n);

    for (let i = n - 1; i >= 0; i--) {
        let sum = 0;

        for (let j = i + 1; j < n; j++) {
            sum += a[i][j] * x[j];
        }

        x[i] = (a[i][n] - sum) / a[i][i];
    }

    document.getElementById('gauss-result').innerHTML =
        x.map((v, i) => `X${i + 1} = ${v.toFixed(4)}`).join('<br>');
}

// Gauss Jordan
function calcGaussJordan() {
    const n = parseInt(document.getElementById('gj-size').value);
    let m = [];

    for (let i = 0; i < n; i++) {
        m[i] = [];
        for (let j = 0; j <= n; j++) {
            m[i][j] = parseFloat(document.getElementById(`gj-r${i}c${j}`).value);
        }
    }

    for (let i = 0; i < n; i++) {
        let pivot = m[i][i];

        for (let j = 0; j <= n; j++) m[i][j] /= pivot;

        for (let k = 0; k < n; k++) {
            if (k !== i) {
                let factor = m[k][i];
                for (let j = 0; j <= n; j++) {
                    m[k][j] -= factor * m[i][j];
                }
            }
        }
    }

    document.getElementById('gj-result').innerHTML =
        m.map((row, i) => `X${i + 1} = ${row[n].toFixed(4)}`).join('<br>');
}

//  Cramer
function calcCramer() {
    const n = parseInt(document.getElementById('cr-size').value);
    let A = [], B = [];

    for (let i = 0; i < n; i++) {
        A[i] = [];
        for (let j = 0; j < n; j++) {
            A[i][j] = parseFloat(document.getElementById(`cr-r${i}c${j}`).value);
        }
        B[i] = parseFloat(document.getElementById(`cr-r${i}c${n}`).value);
    }

    function det(m) {
        if (m.length === 2)
            return m[0][0]*m[1][1] - m[0][1]*m[1][0];

        let d = 0;
        for (let c = 0; c < m.length; c++) {
            d += ((c % 2 === 0 ? 1 : -1) *
                m[0][c] *
                det(m.slice(1).map(r => r.filter((_, i) => i !== c)))
            );
        }
        return d;
    }

    let detA = det(A);

    if (detA === 0) {
        document.getElementById('cr-result').innerText = "No unique solution";
        return;
    }

    let results = [];

    for (let i = 0; i < n; i++) {
        let temp = A.map(r => [...r]);
        for (let j = 0; j < n; j++) temp[j][i] = B[j];

        results.push(`X${i + 1} = ${(det(temp) / detA).toFixed(4)}`);
    }

    document.getElementById('cr-result').innerHTML = results.join('<br>');
}

//  LU
function calcLU() {
    const n = parseInt(document.getElementById('lu-size').value);
    let A = [];

    for (let i = 0; i < n; i++) {
        A[i] = [];
        for (let j = 0; j < n; j++) {
            A[i][j] = parseFloat(document.getElementById(`lu-r${i}c${j}`).value);
        }
    }

    let L = Array.from({length: n}, (_, i) =>
        Array.from({length: n}, (_, j) => (i === j ? 1 : 0))
    );

    let U = Array.from({length: n}, () => Array(n).fill(0));

    for (let i = 0; i < n; i++) {
        for (let k = i; k < n; k++) {
            let sum = 0;
            for (let j = 0; j < i; j++) sum += L[i][j] * U[j][k];
            U[i][k] = A[i][k] - sum;
        }

        for (let k = i + 1; k < n; k++) {
            let sum = 0;
            for (let j = 0; j < i; j++) sum += L[k][j] * U[j][i];
            L[k][i] = (A[k][i] - sum) / U[i][i];
        }
    }

    console.log("L:", L);
    console.log("U:", U);

    document.getElementById('lu-result').innerText =
        "Decomposition done. Check console (F12)";
}