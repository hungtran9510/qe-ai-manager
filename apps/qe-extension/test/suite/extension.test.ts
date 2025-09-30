import * as assert from 'assert';
import * as vscode from 'vscode';
	suite('Extension Activation', () => {
  test('Extension should activate successfully', async () => {
    const extension = vscode.extensions.getExtension('hungtran.cbx-qe-assistant');
    assert.ok(extension, 'Extension not found');
    await extension?.activate();
    assert.ok(extension?.isActive, 'Extension did not activate');
  });
});
