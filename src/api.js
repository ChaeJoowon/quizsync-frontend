const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

async function request(path, options = {}) {
	const res = await fetch(`${API_BASE_URL}${path}`, {
		headers: {
			"Content-Type": "application/json",
			...(options.headers || {}),
		},
		...options,
	});

	if (!res.ok) {
		const text = await res.text();
		throw new Error(`API error ${res.status}: ${text}`);
	}
	if (res.status === 204) return null;
	return res.json();
}

export async function createMatch(nickname, topic) {
	return request(`/api/matches/create`, {
		method: "POST",
		body: JSON.stringify({nickname, topic}),
	});
}

export async function joinMatch(matchId, nickname) {
	return request(`/api/matches/${matchId}/join?nickname=${encodeURIComponent(nickname)}`, {
		method: "POST",
	});
}

export async function startMatch(matchId, {topic, difficulty, count}) {
	return request(`/api/matches/${matchId}/start`, {
		method: "POST",
		body: JSON.stringify({topic, difficulty, count}),
	});
}

export async function startSingleMatch({nickname, topic, difficulty = "easy", count = 5}) {
	return request(`/api/matches/single/start`, {
		method: "POST",
		body: JSON.stringify({nickname, topic, difficulty, count}),
	});
}

export async function getMatch(matchId) {
	return request(`/api/matches/${matchId}`, {
		method: "GET",
	});
}

export async function submitAnswer(matchId, {nickname, selectedIndex}) {
	return request(`/api/matches/${matchId}/submit`, {
		method: "POST",
		body: JSON.stringify({nickname, selectedIndex}),
	});
}
