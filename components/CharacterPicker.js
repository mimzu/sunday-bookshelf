"use client";

// 내 눈사람 고르기 (5종 중 하나). 소품 색은 내 집 색을 따라가요.
import { useApp } from "@/components/AppProvider";
import Snowman from "@/components/Snowman";
import { useToast } from "@/components/Toast";
import { CHARACTERS, houseColor } from "@/lib/looks";

export default function CharacterPicker() {
  const app = useApp();
  const toast = useToast();
  const me = app.getUser(app.me);
  const color = houseColor(me).accent;

  return (
    <div className="picker" role="radiogroup" aria-label="내 눈사람">
      {Object.entries(CHARACTERS).map(([type, c]) => {
        const on = me.character === type;
        return (
          <button
            key={type}
            role="radio"
            aria-checked={on}
            className={`pick ${on ? "on" : ""}`}
            onClick={() => {
              app.setCharacter(type);
              toast(`${c.name}(으)로 바꿨어요 ⛄`);
            }}
          >
            <Snowman type={type} color={color} size={64} />
            <b>{c.name}</b>
            <small>{c.desc}</small>
          </button>
        );
      })}
    </div>
  );
}
