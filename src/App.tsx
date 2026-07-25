import { PlusCircle } from "lucide-react";
import "./App.css";
import { Button } from "./components/ui/button";

function App() {
	return (
		<main className="w-full mx-auto p-4 max-w-3xl">
			<div className="grid grid-cols-1 gap-10">
				<div className="ms-auto">
					<Button size="lg" type="button" className="cursor-pointer">
						<PlusCircle />
						Add New Task
					</Button>
				</div>
				<div></div>
			</div>
		</main>
	);
}

export default App;
