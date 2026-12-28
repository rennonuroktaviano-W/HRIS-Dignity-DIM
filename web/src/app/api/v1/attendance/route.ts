import {
  choice,
  handle,
  invalid,
  number,
  readForm,
  text,
} from "@/lib/server/api";
import { monthlyAttendance, submitAttendance } from "@/lib/server/attendance";
import { authenticate } from "@/lib/server/auth";
import { readPoint } from "@/lib/server/point";

export const GET = handle(async (request) =>
  monthlyAttendance(await authenticate(request)),
);

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  const form = await readForm(request);
  const photo = form.get("photo");
  if (!(photo instanceof File)) throw invalid("Selfie belum ada");
  const outsideType = form.get("outsideType");
  return submitAttendance(user, {
    type: choice(form.get("type"), ["in", "out"], "Jenis absen tidak dikenal"),
    ...readPoint({
      latitude: form.get("latitude"),
      longitude: form.get("longitude"),
    }),
    accuracy: number(form.get("accuracy"), "Lokasi tidak terbaca", 0, 1e6),
    photoAge: number(form.get("photoAge"), "Waktu selfie salah", 0, 86_400),
    photo,
    outside: outsideType === null ? null : readOutside(outsideType, form),
  });
});

function readOutside(value: FormDataEntryValue, form: FormData) {
  const type = choice(value, ["field", "home"], "Jenis kerja tidak dikenal");
  const isField = type === "field";
  return {
    type,
    place: isField ? text(form.get("place"), "Isi nama tempat", 150) : null,
    note: text(
      form.get("note"),
      isField ? "Isi keperluan" : "Isi rencana kerja",
      500,
    ),
  };
}
