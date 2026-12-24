CREATE TABLE notes (
  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL CHECK (title <> '')
);

INSERT INTO notes (title) VALUES ('牛乳を買う'), ('本を返す');
