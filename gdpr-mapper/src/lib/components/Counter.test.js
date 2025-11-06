import { render } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import Counter from './Counter.svelte';

test('it works', async () => {
	const { getByText } = render(Counter);
	const button = getByText('Clicks: 0');
	
	await button.click();
	
	expect(getByText('Clicks: 1')).toBeTruthy();
});