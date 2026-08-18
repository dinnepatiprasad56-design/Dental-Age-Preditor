const { execSync } = require('child_process');
const path = require('path');

console.log('Generating Excel Test Reports (300 test cases per file)...');
try {
  execSync('python scripts/generate_excel_reports.py', {
    cwd: path.resolve(__dirname, '..'),
    stdio: 'inherit'
  });
} catch (err) {
  console.error('Error generating Excel reports:', err);
  process.exit(1);
}
