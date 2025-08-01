const fs = require('fs');

function parseBigIntBase(str, base) {
    let result = 0n;
    const digits = str.toLowerCase();

    for (let i = 0; i < digits.length; i++) {
        const digit = digits[i];
        let value;

        if (digit >= '0' && digit <= '9') {
            value = BigInt(digit.charCodeAt(0) - '0'.charCodeAt(0));
        } else if (digit >= 'a' && digit <= 'z') {
            value = BigInt(digit.charCodeAt(0) - 'a'.charCodeAt(0) + 10);
        } else {
            throw new Error(`Invalid digit '${digit}' in base-${base} number`);
        }

        if (value >= BigInt(base)) {
            throw new Error(`Digit '${digit}' out of range for base-${base}`);
        }

        result = result * BigInt(base) + value;
    }

    return result;
}

function solveCatalogPlacements(filePath) {
    try {
        const rawData = fs.readFileSync(filePath, 'utf-8');
        const jsonData = JSON.parse(rawData);

        const roots = [];
        for (const key in jsonData) {
            if (key !== 'keys') {
                const x = BigInt(key);
                const base = parseInt(jsonData[key].base);
                const valueStr = jsonData[key].value;

                if (isNaN(base)) throw new Error(`Invalid base for key ${key}`);

                const y = parseBigIntBase(valueStr, base); // ✅ safe base conversion
                roots.push({ x, y });
            }
        }

        const k = parseInt(jsonData.keys.k);

        if (roots.length < k) {
            throw new Error(`Not enough roots: need ${k}, but got ${roots.length}`);
        }

        const selectedRoots = roots.slice(0, k);
        let C = 0n;

        for (let i = 0; i < k; i++) {
            let xi = selectedRoots[i].x;
            let yi = selectedRoots[i].y;
            let numerator = 1n;
            let denominator = 1n;

            for (let j = 0; j < k; j++) {
                if (i === j) continue;
                let xj = selectedRoots[j].x;
                numerator *= -xj;
                denominator *= (xi - xj);
            }

            const li = numerator / denominator;
            C += yi * li;
        }

        console.log(`\nDecoded ${k} roots from ${filePath}:`);
        selectedRoots.forEach(root => {
            console.log(`x = ${root.x}, y = ${root.y}`);
        });

        console.log(`\nThe secret (C) is:\n${C.toString()}\n`);

    } catch (error) {
        console.error("\nError:", error.message);
        if (error.code === 'ENOENT') {
            console.log("Ensure the file exists in the directory and is named correctly.");
        } else if (error instanceof SyntaxError) {
            console.log("Invalid JSON format in the file.");
        }
        process.exit(1);
    }
}

// Run on both files
solveCatalogPlacements('test_case.json');
solveCatalogPlacements('test_case_big.json');