.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara223 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara223 demo

grafico:
	./bin/ara223 grafico > assets/grafico.svg

serve:
	./bin/ara223 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara223 grafico > /tmp/ara223-grafico-check.svg
	diff assets/grafico.svg /tmp/ara223-grafico-check.svg
	./bin/ara223 demo > /dev/null
	./bin/ara223 analisar exemplo/casal.json > /dev/null

clean:
	rm -rf node_modules dist
