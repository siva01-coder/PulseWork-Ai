
import { CalendarDays, ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function TaskCard({ task, onStatusChange }) {
  return (
    <Card className="rounded-2xl border-0 shadow-sm transition hover:shadow-md">
      <CardContent className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <Badge className="bg-indigo-50 text-indigo-700">
            {task.category}
          </Badge>

          <Badge
            className={
              task.priority === "High"
                ? "bg-red-50 text-red-700"
                : task.priority === "Medium"
                ? "bg-amber-50 text-amber-700"
                : "bg-green-50 text-green-700"
            }
          >
            {task.priority}
          </Badge>
        </div>

        <h3 className="text-base font-semibold text-slate-900">
          {task.title}
        </h3>

        <p className="mt-2 min-h-[40px] text-sm text-slate-500">
          {task.description}
        </p>

        <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
          <CalendarDays size={14} />
          Due: {task.due}
        </div>

        <div className="mt-5">
          <div className="mb-2 flex justify-between text-xs">
            <span className="text-gray-500">Progress</span>
            <span className="font-semibold">
              {task.progress}%
            </span>
          </div>

          <Progress value={task.progress} className="h-2" />
        </div>

        <div className="mt-5 flex items-center justify-between border-t pt-4">
          <Select
            value={task.status}
            onValueChange={(status) =>
              onStatusChange(task.id, status)
            }
          >
            <SelectTrigger className="w-[130px] rounded-lg text-xs">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="To Do">To Do</SelectItem>
              <SelectItem value="In Progress">
                In Progress
              </SelectItem>
              <SelectItem value="Completed">
                Completed
              </SelectItem>
            </SelectContent>
          </Select>

          <Button variant="ghost" size="sm">
            Details
            <ArrowUpRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
