import {useEffect, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {getMatch, startMatch, submitAnswer} from "../api.js";
import {
	Box,
	Button,
	Container,
	Paper,
	Typography,
	Stack,
	Chip,
	Card,
	CardActionArea,
	CardContent,
	CircularProgress,
	Alert,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";

function MatchPage() {
	const {matchId} = useParams();
	const navigate = useNavigate();
	const [nickname] = useState(() => localStorage.getItem("nickname") || "");
	const [match, setMatch] = useState(null);
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [answerFeedback, setAnswerFeedback] = useState(null); // { nickname, correct }

	useEffect(() => {
		if (!answerFeedback) return;
		const timer = setTimeout(() => {
			setAnswerFeedback(null);
		}, 3000);
		return () => clearTimeout(timer);
	}, [answerFeedback]);

	// ✅ 닉네임 없으면 루트로 보내기
	useEffect(() => {
		if (!nickname) {
			navigate("/");
		}
	}, [navigate, nickname]);

	// ✅ 처음 한 번 매치 정보 가져오기
	useEffect(() => {
		if (!matchId) return;
		const fetchMatch = async () => {
			try {
				const data = await getMatch(matchId);
				setMatch(data);
			} catch (e) {
				console.error(e);
				alert("매치 정보를 불러오지 못했습니다: " + e.message);
				navigate("/lobby");
			} finally {
				setLoading(false);
			}
		};
		fetchMatch();
	}, [matchId, navigate]);

	// ✅ 주기적으로 상태 폴링 (새로고침 없이 상대 플레이어 진행 상황 반영)
	useEffect(() => {
		if (!matchId) return;

		let stopped = false;

		const poll = async () => {
			try {
				const data = await getMatch(matchId);
				if (!stopped) {
					// prev 안 쓰고 그대로 덮어쓰기 → 경고 제거
					setMatch(data);
				}
			} catch (e) {
				console.error("폴링 중 에러:", e);
				// 폴링 에러는 조용히 무시 (네트워크 순간 끊김 등)
			}
		};

		const intervalId = setInterval(poll, 1500); // 1.5초마다

		return () => {
			stopped = true;
			clearInterval(intervalId);
		};
	}, [matchId]);

	const handleStart = async () => {
		if (!matchId || !match) return;
		const selectedTopic = localStorage.getItem("selectedTopic") || "일반 상식 퀴즈";

		try {
			const started = await startMatch(matchId, {
				topic: selectedTopic,
				difficulty: "easy",
				count: 5,
			});
			setMatch(started);
		} catch (e) {
			console.error(e);
			alert("게임 시작 실패: " + e.message);
		}
	};

	const handleOptionClick = async (index) => {
		if (!matchId || !match || submitting) return;
		if (!match.currentQuestion) {
			alert("현재 진행 중인 문제가 없습니다.");
			return;
		}

		setSubmitting(true);
		try {
			const res = await submitAnswer(matchId, {
				nickname,
				selectedIndex: index,
			});

			// 현재 플레이어 기준 정답 여부 피드백 저장
			setAnswerFeedback({
				nickname,
				correct: res.correct,
			});

			if (res.gameFinished) {
				// 서버 상태는 폴링으로도 갱신되지만, 바로 결과 페이지로 보내자
				navigate(`/result/${matchId}`);
			} else {
				// 체감상 빠르게 보이도록 로컬 상태도 바로 업데이트
				setMatch((prev) => {
					if (!prev) return prev;
					return {
						...prev,
						currentIndex: prev.currentIndex + 1,
						currentQuestion: res.nextQuestion,
						hostScore: prev.hostNickname === nickname ? res.currentScore : prev.hostScore,
						guestScore: prev.guestNickname === nickname ? res.currentScore : prev.guestScore,
					};
				});
			}
		} catch (e) {
			console.error(e);
			alert("정답 제출 실패: " + e.message);
		} finally {
			setSubmitting(false);
		}
	};

	if (loading || !match) {
		return (
			<Container maxWidth='md' sx={{mt: 8, textAlign: "center"}}>
				<CircularProgress />
				<Typography variant='body1' sx={{mt: 2}}>
					매치를 불러오는 중입니다...
				</Typography>
			</Container>
		);
	}

	const isHost = match.hostNickname === nickname;
	const isSingleMode = !match.guestNickname && match.started;

	const showGeneratingOverlay = match.generating && !match.started && match.hostNickname && match.guestNickname;
	const selectedTopic = match.topic || "일반 상식 퀴즈";
	const q = match.currentQuestion;

	return (
		<Container maxWidth='md' sx={{mt: 4, mb: 4}}>
			{/* 상단 정보 카드 */}
			<Paper
				elevation={3}
				sx={{
					p: 3,
					borderRadius: 3,
					mb: 3,
					display: "flex",
					flexDirection: {xs: "column", sm: "row"},
					gap: 2,
					alignItems: {xs: "flex-start", sm: "center"},
					justifyContent: "space-between",
				}}>
				<Box>
					<Typography variant='h5' fontWeight='bold' gutterBottom>
						매치 ID: {match.id}
					</Typography>
					<Typography variant='subtitle1' color='text.secondary'>
						토픽: {selectedTopic}
					</Typography>
					<Stack direction='row' spacing={1} sx={{mt: 1}}>
						<Chip
							label={match.started ? (match.finished ? "게임 종료" : "진행 중") : "대기 중"}
							color={match.finished ? "default" : match.started ? "success" : "warning"}
						/>
						<Chip label={`문제 ${match.currentIndex + 1} / ${match.totalQuestions}`} variant='outlined' />
					</Stack>
				</Box>

				<Box>
					<Typography variant='body1' gutterBottom>
						Host: <strong>{match.hostNickname}</strong> ({match.hostScore ?? 0}
						점)
					</Typography>
					{isSingleMode ? (
						<Typography variant='body2' color='text.secondary' gutterBottom>
							싱글 플레이 모드
						</Typography>
					) : (
						<Typography variant='body1' gutterBottom>
							Guest: <strong>{match.guestNickname ?? "(대기 중)"}</strong> ({match.guestScore ?? 0}점)
						</Typography>
					)}

					{answerFeedback && (
						<Alert severity={answerFeedback.correct ? "success" : "error"} sx={{mt: 1}}>
							{answerFeedback.correct
								? `${answerFeedback.nickname}님, 정답입니다! (+10점)`
								: `${answerFeedback.nickname}님, 아쉽지만 오답입니다.`}
						</Alert>
					)}

					{!match.started && (
						<Box sx={{mt: 1, textAlign: {xs: "left", sm: "right"}}}>
							{isHost ? (
								<Button
									variant='contained'
									startIcon={match.generating ? <CircularProgress size={18} color='inherit' /> : <PlayArrowIcon />}
									onClick={handleStart}
									disabled={!!match.finished || match.generating || !match.guestNickname}>
									{match.generating ? "문제 생성 중..." : "게임 시작"}
								</Button>
							) : (
								<Typography variant='body2' color='text.secondary'>
									{match.generating
										? "🤖AI 가 문제를 생성하고 있습니다..."
										: "호스트가 게임을 시작하기를 기다리는 중..."}
								</Typography>
							)}
						</Box>
					)}
				</Box>
			</Paper>

			{showGeneratingOverlay && (
				<Box
					sx={{
						position: "fixed",
						inset: 0,
						bgcolor: "rgba(255,255,255,0.8)",
						zIndex: 2000,
						display: "flex",
						flexDirection: "column",
						justifyContent: "center",
						alignItems: "center",
					}}>
					<CircularProgress size={64} />
					<Box
						sx={{
							mt: 2,
							"@keyframes bounce": {
								"0%, 100%": {transform: "translateY(0)"},
								"50%": {transform: "translateY(-4px)"},
							},
							animation: "bounce 1.2s ease-in-out infinite",
						}}>
						<Typography variant='h6'>🤖AI 가 문제를 생성하고 있습니다...</Typography>
					</Box>
				</Box>
			)}

			{/* 문제 카드 */}
			{match.started && !match.finished && q && (
				<Card
					elevation={4}
					sx={{
						borderRadius: 3,
					}}>
					<CardContent>
						<Typography variant='h6' gutterBottom>
							문제
						</Typography>
						<Typography variant='body1' sx={{mb: 3}}>
							{q.prompt}
						</Typography>

						<Stack spacing={1}>
							{q.options.map((opt, idx) => (
								<Card
									key={idx}
									variant='outlined'
									sx={{
										borderRadius: 2,
										overflow: "hidden",
									}}>
									<CardActionArea disabled={submitting} onClick={() => handleOptionClick(idx)}>
										<Box sx={{p: 1.5}}>
											<Typography variant='body1'>
												{idx + 1}. {opt}
											</Typography>
										</Box>
									</CardActionArea>
								</Card>
							))}
						</Stack>
					</CardContent>
				</Card>
			)}

			{/* 종료 상태 */}
			{match.finished && (
				<Paper elevation={2} sx={{p: 3, mt: 3, borderRadius: 3, textAlign: "center"}}>
					<Typography variant='h6' gutterBottom>
						게임이 종료되었습니다.
					</Typography>
					<Typography variant='body1' sx={{mb: 2}}>
						결과 화면으로 이동해서 최종 점수를 확인해 보세요.
					</Typography>
					<Button variant='contained' onClick={() => navigate(`/result/${matchId}`)}>
						결과 보기
					</Button>
				</Paper>
			)}
		</Container>
	);
}

export default MatchPage;
