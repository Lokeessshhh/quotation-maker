const { execSync } = require('child_process');

try {
  const token = execSync('gh auth token').toString().trim();
  console.log('Got token length:', token.length);
  const targetUrl = 'https://' + token + '@github.com/Lokeessshhh/quotation-maker.git';
  console.log('Pushing to GitHub...');
  const res = execSync('git -c credential.helper= push -u ' + targetUrl + ' main --force', {
    encoding: 'utf8',
    timeout: 60000
  });
  console.log('✅ PUSH SUCCESSFUL!\n', res);
} catch (err) {
  console.error('Push error:', err.stdout || err.stderr || err.message);
  process.exit(1);
}
