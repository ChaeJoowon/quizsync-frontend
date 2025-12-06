import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {Container, Paper, TextField, Button, Typography, Box} from "@mui/material";

function NicknamePage() {
	const [nickname, setNickname] = useState(localStorage.getItem("nickname") || "");
	const navigate = useNavigate();

	const handleSubmit = (e) => {
		e.preventDefault();
		const trimmed = nickname.trim();
		if (!trimmed) {
			alert("닉네임을 입력해주세요.");
			return;
		}
		localStorage.setItem("nickname", trimmed);
		navigate("/lobby");
	};

	return (
		<Container maxWidth='sm' sx={{mt: 8}}>
			<Paper
				elevation={4}
				sx={{
					p: 4,
					borderRadius: 3,
					textAlign: "center",
				}}>
				<Typography variant='h4' fontWeight='bold' gutterBottom>
					QuizSync
				</Typography>

				<Typography variant='body1' color='text.secondary' sx={{mb: 3}}>
					닉네임을 먼저 정해주세요.
				</Typography>

				<Box
					component='form'
					onSubmit={handleSubmit}
					sx={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 2,
					}}>
					<TextField
						label='닉네임'
						variant='outlined'
						fullWidth
						value={nickname}
						onChange={(e) => setNickname(e.target.value)}
					/>

					<Button
						type='submit'
						variant='contained'
						size='large'
						sx={{
							mt: 1,
							width: "100%",
							fontWeight: "bold",
						}}>
						입장
					</Button>
				</Box>
			</Paper>
		</Container>
	);
}

export default NicknamePage;
