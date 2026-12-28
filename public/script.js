for (const chart of document.querySelectorAll('.chart')) {
	const days = JSON.parse(chart.dataset.days);
	const [plot, cursor, tip] = ['.plot', '.cursor', '.tip'].map((selector) => chart.querySelector(selector));
	const name = (source) => chart.closest('section').querySelector(`li.${source} a`).textContent;
	let current = days.length - 1;
	const show = (index) => {
		current = Math.max(0, Math.min(days.length - 1, index));
		const { x, day, counts } = days[current];
		cursor.style.left = x + '%';
		tip.replaceChildren(day, ...Object.entries(counts).map(([source, count]) => {
			const [row, value] = [document.createElement('p'), document.createElement('strong')];
			row.className = source;
			value.textContent = count.toLocaleString('en');
			row.append(value, ' ' + name(source));
			return row;
		}));
		cursor.hidden = tip.hidden = false;
		// Beside the cursor, on the side with more room, and never outside the card.
		const at = (x / 100) * plot.clientWidth;
		const left = x > 50 ? at - tip.offsetWidth - 12 : at + 12;
		tip.style.left = Math.max(-46, Math.min(left, plot.clientWidth - tip.offsetWidth)) + 'px';
	};
	const hide = () => (cursor.hidden = tip.hidden = true);
	const point = ({ clientX }) => {
		const { left, width } = plot.getBoundingClientRect();
		const x = ((clientX - left) / width) * 100;
		show(days.reduce((best, day, index) => (Math.abs(day.x - x) < Math.abs(days[best].x - x) ? index : best), 0));
	};
	chart.addEventListener('pointermove', point);
	chart.addEventListener('pointerdown', point);
	chart.addEventListener('pointerleave', hide);
	chart.addEventListener('focus', () => chart.matches(':focus-visible') && show(current));
	chart.addEventListener('blur', hide);
	chart.addEventListener('keydown', (event) => {
		const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
		if (!step) return;
		event.preventDefault();
		show(current + step);
	});
}
for (const button of document.querySelectorAll('button')) {
	button.addEventListener('click', async () => {
		await navigator.clipboard.writeText(button.previousElementSibling.textContent);
		button.textContent = 'Copied';
		setTimeout(() => (button.textContent = 'Copy code'), 2000);
	});
}
